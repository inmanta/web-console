import { ServiceInstanceModel, ServiceModel } from "@inmanta/web-console-core";
import {
  instanceData,
  instanceDataDeleted,
  serviceModel,
} from "@inmanta/web-console-feature-lsm/Slices/ServiceInstanceDetails/Test/mockData";
import { getAvailableStateTargets, getExpertStateTargets, isTransferDisabled } from "./StateUtils";

describe("isTransferDisabled", () => {
  it("should return true when serviceEntity is undefined", () => {
    const instance: ServiceInstanceModel = instanceData;
    const result = isTransferDisabled(instance, "on_update", undefined);

    expect(result).toBe(true);
  });

  it("should return false when transfer is found for the current state and transferType", () => {
    const instance: ServiceInstanceModel = instanceData;
    const serviceEntity: ServiceModel = serviceModel;

    const result = isTransferDisabled(instance, "on_update", serviceEntity);

    expect(result).toBe(false);
  });

  it("should return true when no transfer is found for the current state and transferType", () => {
    const instance: ServiceInstanceModel = instanceDataDeleted;
    const serviceEntity: ServiceModel = serviceModel;

    const result = isTransferDisabled(instance, "on_update", serviceEntity);

    expect(result).toBe(true);
  });
});

describe("getAvailableStateTargets", () => {
  it("should return an empty array if serviceEntity is undefined", () => {
    const result = getAvailableStateTargets("up", undefined);

    expect(result).toEqual([]);
  });

  it("should return an empty array if no transfers match the current state", () => {
    const serviceEntity: ServiceModel = serviceModel;

    const result = getAvailableStateTargets("terminated", serviceEntity);

    expect(result).toEqual([]);
  });

  it("should return the target state when there is a transfer matching the current state", () => {
    const serviceEntity: ServiceModel = serviceModel;

    const result = getAvailableStateTargets("up", serviceEntity);

    // "setting_start" (the web_button_* example transfer, issue #7093) sorts before "update_start"
    expect(result.map((stateTarget) => stateTarget.target)).toEqual([
      "setting_start",
      "update_start",
    ]);
  });

  it("should return multiple targets if there are multiple matching transfers", () => {
    const serviceEntity: ServiceModel = serviceModel;

    const result = getAvailableStateTargets("update_start", serviceEntity);

    expect(result.map((stateTarget) => stateTarget.target)).toEqual([
      "update_acknowledged",
      "update_acknowledged_failed",
    ]);
  });

  it("should carry the transfer's annotations forward on the returned target", () => {
    const serviceEntity: ServiceModel = serviceModel;

    const result = getAvailableStateTargets("up", serviceEntity);
    const updateStart = result.find((stateTarget) => stateTarget.target === "update_start");

    expect(updateStart?.transfer.annotations?.web_confirm).toBe(
      "Apply the updated attributes to the running service?"
    );
  });
});

describe("getExpertStateTargets", () => {
  it("should return an empty array if serviceEntity is undefined", () => {
    const result = getExpertStateTargets(undefined);

    expect(result).toEqual([]);
  });

  it("should return all target states from the transfer models", () => {
    const serviceEntity: ServiceModel = serviceModel;

    const result = getExpertStateTargets(serviceEntity);

    expect(result).toEqual([
      "acknowledged",
      "creating",
      "deleting",
      "failed",
      "rejected",
      "rollback",
      "setting_start",
      "start",
      "terminated",
      "up",
      "update_acknowledged",
      "update_acknowledged_failed",
      "update_cleanup",
      "update_cleanup_failed",
      "update_failed",
      "update_inprogress",
      "update_rejected",
      "update_rejected_failed",
      "update_start",
      "update_start_failed",
    ]);
  });

  it("should handle an empty transfer array", () => {
    const serviceEntity: ServiceModel = serviceModel;

    serviceModel.lifecycle.transfers = [];

    const result = getExpertStateTargets(serviceEntity);

    expect(result).toEqual([]);
  });
});
