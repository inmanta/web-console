import { useContext } from "react";
import { UseQueryResult, useQuery } from "@tanstack/react-query";
import {
  EmbeddedEntity,
  InstanceAttributeModel,
  ServiceInstanceModel,
  ServiceModel,
} from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { CustomError, useGet, REFETCH_INTERVAL } from "@inmanta/web-console-core/Queries/Helpers";
import { KeyFactory, SliceKeys } from "@inmanta/web-console-core/Queries/Helpers/KeyFactory";

/**
 * A service instance with its related instances and optional canvas coordinates.
 */
export interface InstanceWithRelations {
  instance: ServiceInstanceModel;
  interServiceRelations: ServiceInstanceModel[];
  coordinates?: string;
}

interface GetInstanceWithRelationsHook {
  useOneTime: () => UseQueryResult<InstanceWithRelations, CustomError>;
  useContinuous: () => UseQueryResult<InstanceWithRelations, CustomError>;
  useOneTimeNoRefetch: () => UseQueryResult<InstanceWithRelations, CustomError>;
}

/**
 * React Query hook to fetch an instance with its related instances from the API. The related instances are all instances connected with given instance by inter-service relation, both, as a parent and as a child.
 * @param {string} instanceId - The ID of the instance to fetch.
 * @param {boolean} includesReferencedBy - A flag indicating if we should fetch instances that reference our main instance - defaults to false.
 * @param {ServiceModel} [serviceModel] - The service Model of the instance (optional as it can be undefined at the init of the component that use the hook)
 * @returns  {GetInstanceWithRelationsHook} An object containing a custom hook to fetch the instance with its related instances.
 */
export const useGetInstanceWithRelations = (
  instanceId: string,
  includesReferencedBy: boolean = false,
  serviceModel?: ServiceModel
): GetInstanceWithRelationsHook => {
  const getUrl = (id: string) =>
    `/lsm/v1/service_inventory?service_id=${id}&include_deployment_progress=false&exclude_read_only_attributes=false&include_referenced_by=${includesReferencedBy}&include_metadata=true`;
  const { environmentHandler } = useContext(DependencyContext);
  const env = environmentHandler.useId();
  const get = useGet(env)<{ data: ServiceInstanceModel }>;

  /**
   * Collects the names of all inter-service relations of a service model or embedded entity,
   * recursing into its embedded entities.
   *
   * @param {ServiceModel | EmbeddedEntity} serviceModel - The service model or embedded entity from which to extract the relations.
   * @returns {string[]} An array of the names of all relations.
   */
  const getAllRelationNames = (serviceModel: ServiceModel | EmbeddedEntity): string[] => {
    const relations = serviceModel.inter_service_relations.map((relation) => relation.name) || [];

    const nestedRelations = serviceModel.embedded_entities.flatMap((entity) =>
      getAllRelationNames(entity)
    );

    return [...relations, ...nestedRelations];
  };

  /**
   * Collects the names of all embedded entities of a service model or embedded entity,
   * recursing into nested embedded entities.
   *
   * @param {ServiceModel | EmbeddedEntity} serviceModel - The service model or embedded entity from which to extract the embedded entities.
   * @returns {string[]} An array of the names of all embedded entities.
   */
  const getAllEmbeddedEntityNames = (serviceModel: ServiceModel | EmbeddedEntity): string[] => {
    const embeddedEntities = serviceModel.embedded_entities.map((entity) => entity.name);
    const nestedEmbeddedEntities = serviceModel.embedded_entities.flatMap((entity) =>
      getAllEmbeddedEntityNames(entity)
    );

    return [...embeddedEntities, ...nestedEmbeddedEntities];
  };

  /**
   * Collects the inter-service-relation ids from the attributes, recursing into embedded entities.
   *
   * @param {InstanceAttributeModel} attributes - The attributes from which to extract the related Ids.
   * @param {string[]} relationNames - The names of the relations to extract.
   * @param {string[]} embeddedNames - The names of the embedded entities that can have relations.
   *
   * @returns {string[]} An array of the Ids of all related instances.
   */
  const getInterServiceRelationIds = (
    attributes: InstanceAttributeModel,
    relationNames: string[],
    embeddedNames: string[]
  ): string[] => {
    const relationIds = relationNames
      .flatMap((relationName) => attributes[relationName]) // A relation holds one id or an array of ids.
      .filter((id): id is string => typeof id === "string");

    const embeddedRelationsIds = embeddedNames.flatMap((embeddedName) => {
      const embeddedAttributes = attributes[embeddedName];

      if (!embeddedAttributes) {
        return [];
      }

      if (Array.isArray(embeddedAttributes)) {
        return embeddedAttributes.flatMap((embedded) =>
          getInterServiceRelationIds(embedded, relationNames, embeddedNames)
        );
      } else {
        return getInterServiceRelationIds(
          embeddedAttributes as InstanceAttributeModel,
          relationNames,
          embeddedNames
        );
      }
    });

    const ids = [...relationIds, ...embeddedRelationsIds].filter(Boolean);

    return ids;
  };

  /**
   *  For a given instance Id, fetches the root instance with its corresponding inter-service-relation instances.
   * @param {string} id - The ID of the instance to fetch.
   * @returns {Promise<InstanceWithRelations>} An object containing the fetched instance and its related instances.
   * @throws Error if the instance fails to fetch.
   */
  const fetchInstanceWithRelations = async (id: string): Promise<InstanceWithRelations> => {
    const interServiceRelations: ServiceInstanceModel[] = [];
    const { data: instance } = await get(getUrl(id));
    let serviceIds: string[] = [];

    if (serviceModel) {
      const attributesToFetch = getAllRelationNames(serviceModel);
      const uniqueAttributes = [...new Set(attributesToFetch)];
      const allEmbedded = getAllEmbeddedEntityNames(serviceModel);
      // Ignores rollback_attributes.
      const attributes = instance.active_attributes || instance.candidate_attributes || {};

      serviceIds = getInterServiceRelationIds(attributes, uniqueAttributes, allEmbedded);
    }

    const allIds = [...new Set([...serviceIds, ...(instance.referenced_by || [])])];

    await Promise.all(
      allIds.map(async (relatedId) => {
        const interServiceRelation = await get(getUrl(relatedId));

        if (interServiceRelation) {
          interServiceRelations.push(interServiceRelation.data);
        }

        return interServiceRelation;
      })
    );

    return {
      instance,
      interServiceRelations,
    };
  };

  const queryKey = getInstanceWithRelationsKey.single(instanceId, [env, { includesReferencedBy }]);

  return {
    useOneTime: (): UseQueryResult<InstanceWithRelations, CustomError> =>
      useQuery({
        queryKey,
        queryFn: () => fetchInstanceWithRelations(instanceId),

        enabled: serviceModel !== undefined && instanceId !== "" && instanceId !== undefined,
        gcTime: 0,
      }),
    useContinuous: (): UseQueryResult<InstanceWithRelations, CustomError> =>
      useQuery({
        queryKey,
        queryFn: () => fetchInstanceWithRelations(instanceId),

        refetchInterval: (query) => (query.state.error ? false : REFETCH_INTERVAL),
        enabled: serviceModel !== undefined && instanceId !== "" && instanceId !== undefined,
      }),
    useOneTimeNoRefetch: (): UseQueryResult<InstanceWithRelations, CustomError> =>
      useQuery({
        queryKey,
        queryFn: () => fetchInstanceWithRelations(instanceId),

        enabled: serviceModel !== undefined && instanceId !== "" && instanceId !== undefined,
        gcTime: 0,
        refetchOnWindowFocus: false,
      }),
  };
};

export const getInstanceWithRelationsKey = new KeyFactory(
  SliceKeys.serviceInstance,
  "get_instance_with_relations"
);
