import { UseQueryResult, useQuery } from "@tanstack/react-query";
import { GraphQLSchema, buildClientSchema, IntrospectionQuery } from "graphql";
import { CustomError, useGetWithOptionalEnv } from "@inmanta/web-console-core/Queries/Helpers";
import { KeyFactory, SliceKeys } from "@inmanta/web-console-core/Queries/Helpers/KeyFactory";

interface SchemaResponse {
  data: IntrospectionQuery;
}

export const graphQLSchemaKey = new KeyFactory(SliceKeys.graphiql, "get_graphql_schema");

/**
 * Builds the schema from the introspection result. Defined outside the hook, so React Query only
 * runs it again when the response changes, and GraphiQL keeps the same schema object.
 */
const buildSchema = (response: SchemaResponse): GraphQLSchema => buildClientSchema(response.data);

/**
 * React Query hook for fetching the GraphQL schema from /api/v2/graphql/schema.
 * An introspection result that no schema can be built from fails the query.
 *
 * @param {string} [env] - Optional environment Id to include as X-Inmanta-Tid header.
 * @returns {UseQueryResult<GraphQLSchema>} The query result containing the built GraphQLSchema.
 */
export const useGetGraphQLSchema = (env?: string): UseQueryResult<GraphQLSchema, CustomError> => {
  const get = useGetWithOptionalEnv(env)<SchemaResponse>;

  return useQuery({
    queryKey: graphQLSchemaKey.single("schema", [env ?? ""]),
    queryFn: () => get("/api/v2/graphql/schema"),
    select: buildSchema,
  });
};
