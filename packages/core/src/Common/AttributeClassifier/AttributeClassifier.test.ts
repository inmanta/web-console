import {
  classifiedAttributes,
  rawAttributes,
} from "@inmanta/web-console-test-utils/Data/attributeClassifier";
import { AttributeClassifier } from "./AttributeClassifier";

test("GIVEN AttributeClassifier WHEN provided with a mixed attributes object THEN returns the correct list of ClassifiedAttributes", () => {
  const classifier = new AttributeClassifier();

  expect(classifier.classify(rawAttributes)).toEqual(classifiedAttributes);
});

test("GIVEN AttributeClassifier WHEN includeAllKeys is true THEN the version and requires keys are classified too", () => {
  const classifier = new AttributeClassifier({ includeAllKeys: true });

  expect(
    classifier.classify({ version: rawAttributes.version, requires: rawAttributes.requires })
  ).toEqual([
    { kind: "SingleLine", key: "requires", value: rawAttributes.requires },
    { kind: "SingleLine", key: "version", value: rawAttributes.version },
  ]);
});
