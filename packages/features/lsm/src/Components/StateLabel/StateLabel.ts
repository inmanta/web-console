import React from "react";
import { findLifecycleState, ServiceModel } from "@inmanta/web-console-core";
import { InstanceStateLabel } from "@inmanta/web-console-ui/Components/InstanceState";

interface StateLabelProps {
  service: ServiceModel | undefined;
  state: string;
}

/**
 * The StateLabel Component
 *
 * @Props {Props} - The props of the component.
 *  @prop {ServiceModel | undefined} service - the service model containing the different available states
 *  @prop {string} state - the state that needs to be be matched against the available states in the model
 * @returns {React.FC<StateLabelProps>} A React Component displaying a label tag for the state with the right color
 */
export const StateLabel: React.FC<StateLabelProps> = ({ service, state }) => {
  if (!service) {
    return state;
  }

  // The service entity lifecycle contains all of the states an instance of that entity can reach
  const lifecycleState = findLifecycleState(service.lifecycle.states, state);

  if (!lifecycleState) {
    return null;
  }

  return InstanceStateLabel({
    name: lifecycleState.name,
    label: lifecycleState.label,
    annotations: lifecycleState.annotations,
  });
};
