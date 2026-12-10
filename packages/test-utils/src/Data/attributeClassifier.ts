import type { ClassifiedAttribute } from "@inmanta/web-console-core/Common/AttributeClassifier/ClassifiedAttribute";
import { JsonFormatter } from "@inmanta/web-console-core/Common/JsonFormatter";
import { XmlFormatter } from "@inmanta/web-console-core/Common/XmlFormatter";

const json = new JsonFormatter();
const xml = new XmlFormatter();

export const rawAttributes = {
  a: 123,
  aa: false,
  aaa: true,
  b: "some string",
  c: "<note><to>Tove</to><from>Jani</from></note>",
  d: {
    key: "value",
  },
  e: "<<undefined>>",
  f: "This text has a length longer than 80. abcdefghijklmnopqrstvuwxyz abcdefghijklmnopqrstvuwxyz",
  ff: "This text contains a newline.\nblablabla...",
  g: {},
  hash: "filehash",
  jsonArrayString: "[1, 2, 3]",
  jsonObjectString: '{"key": "value"}',
  jsonScalarString: '"just a quoted string"',
  some_password: "abcde",
  wrongXml1: "<class 'AttributeError'>: 'RPCError' object has no attribute '_tag'",
  wrongXml2: "<class 'AttributeError'>",
  whiteSpacedXML: "  <note><to>Tove</to><from>Jani</from></note> ",
  // "version" and "requires" are ignored by default and never appear in `classifiedAttributes`.
  version: "1.0",
  requires: "std::testmodule",
};

// JSON/XML values are derived from the shared formatters (never hardcoded) so the
// expectations track the formatters' indentation instead of breaking when it changes.
export const classifiedAttributes: ClassifiedAttribute[] = [
  { kind: "SingleLine", key: "a", value: "123" },
  { kind: "SingleLine", key: "aa", value: "false" },
  { kind: "SingleLine", key: "aaa", value: "true" },
  { kind: "SingleLine", key: "b", value: rawAttributes.b },
  { kind: "Xml", key: "c", value: xml.format(rawAttributes.c), rawValue: rawAttributes.c },
  {
    kind: "Json",
    key: "d",
    value: json.format(rawAttributes.d),
    rawValue: JSON.stringify(rawAttributes.d),
  },
  { kind: "Undefined", key: "e" },
  { kind: "Code", key: "f", value: rawAttributes.f },
  { kind: "Code", key: "ff", value: rawAttributes.ff },
  {
    kind: "Json",
    key: "g",
    value: json.format(rawAttributes.g),
    rawValue: JSON.stringify(rawAttributes.g),
  },
  { kind: "File", key: "hash", value: rawAttributes.hash },
  {
    kind: "Json",
    key: "jsonArrayString",
    value: json.format(JSON.parse(rawAttributes.jsonArrayString)),
    rawValue: rawAttributes.jsonArrayString,
  },
  {
    kind: "Json",
    key: "jsonObjectString",
    value: json.format(JSON.parse(rawAttributes.jsonObjectString)),
    rawValue: rawAttributes.jsonObjectString,
  },
  { kind: "SingleLine", key: "jsonScalarString", value: rawAttributes.jsonScalarString },
  { kind: "Password", key: "some_password", value: "****" },
  {
    kind: "Xml",
    key: "whiteSpacedXML",
    value: xml.format(rawAttributes.whiteSpacedXML),
    rawValue: rawAttributes.whiteSpacedXML,
  },
  { kind: "SingleLine", key: "wrongXml1", value: rawAttributes.wrongXml1 },
  {
    kind: "Xml",
    key: "wrongXml2",
    value: xml.format(rawAttributes.wrongXml2),
    rawValue: rawAttributes.wrongXml2,
  },
];
