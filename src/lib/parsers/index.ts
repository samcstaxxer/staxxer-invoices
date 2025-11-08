import { env } from "@/env";
import { prisma } from "@/server/db";
import type { InvoiceParser } from "@/lib/parsers/base";
import { mockParser } from "@/lib/parsers/mock";

export const PARSER_PROVIDERS = ["mock", "mindee", "gdocai", "awstextract"] as const;

export type ParserProvider = (typeof PARSER_PROVIDERS)[number];

const unsupportedParser = (name: ParserProvider): InvoiceParser => ({
  name,
  async parse() {
    throw new Error(
      `Parser provider "${name}" is not configured in this prototype. Update the implementation before enabling it.`,
    );
  },
});

const parserRegistry: Record<ParserProvider, InvoiceParser> = {
  mock: mockParser,
  mindee: unsupportedParser("mindee"),
  gdocai: unsupportedParser("gdocai"),
  awstextract: unsupportedParser("awstextract"),
};

export async function getActiveProvider(): Promise<ParserProvider> {
  const setting = await prisma.setting.findUnique({
    where: { id: "singleton" },
  });

  if (setting && PARSER_PROVIDERS.includes(setting.provider as ParserProvider)) {
    return setting.provider as ParserProvider;
  }

  return env.PARSER_PROVIDER ?? "mock";
}

export async function getActiveParser(): Promise<InvoiceParser> {
  const provider = await getActiveProvider();
  return parserRegistry[provider];
}

export function getParser(provider: ParserProvider): InvoiceParser {
  return parserRegistry[provider];
}
