import { Agent, AgentStatus } from "@inmanta/web-console-core/Domain/Agent";

const data: Agent[] = [
  {
    environment: "80a8d40c-0323-4305-822d-d377ada8ce04",
    name: "aws",
    last_failover: "2021-11-23T10:52:06.409801",
    paused: false,
    process_id: "1234",
    process_name: "aws-process",
    unpause_on_resume: true,
    status: AgentStatus.up,
  },
  {
    environment: "80a8d40c-0323-4305-822d-d377ada8ce04",
    name: "bru-23-r321",
    last_failover: "2021-11-23T10:52:06.409801",
    paused: true,
    unpause_on_resume: true,
    status: AgentStatus.paused,
  },
  {
    environment: "80a8d40c-0323-4305-822d-d377ada8ce04",
    name: "bru-23-r322",
    last_failover: "2021-11-23T10:52:06.409801",
    paused: true,
    unpause_on_resume: true,
    status: AgentStatus.paused,
  },
  {
    environment: "80a8d40c-0323-4305-822d-d377ada8ce04",
    name: "ecx",
    last_failover: "2021-03-18T17:30:41.382721",
    paused: true,
    unpause_on_resume: false,
    status: AgentStatus.paused,
  },
  {
    environment: "80a8d40c-0323-4305-822d-d377ada8ce04",
    name: "internal",
    last_failover: "2021-11-23T10:52:06.409801",
    paused: false,
    process_id: "789",
    process_name: "internal_agent",
    unpause_on_resume: true,
    status: AgentStatus.up,
  },
  {
    environment: "80a8d40c-0323-4305-822d-d377ada8ce04",
    name: "sirius",
    last_failover: "2021-11-23T10:52:06.409801",
    paused: true,
    unpause_on_resume: true,
    status: AgentStatus.paused,
  },
];

export const agentsResponse = {
  data,
  links: { self: "/api/v2/agents?limit=100&sort=name.ASC" },
  metadata: { total: 6, before: 0, after: 0, page_size: 100 },
};
