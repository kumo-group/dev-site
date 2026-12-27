import { getAllContent } from "./content";
import { answerPageSchema } from "./answer-page-schema";
import { answerProductIds, type AnswerProduct } from "./answer-products";

/** Read validated product guides without loading compiled MDX, for discovery and scripts. */
export function getAnswerEntries(product?: AnswerProduct) {
  return (product ? [product] : answerProductIds)
    .flatMap((productId) =>
      getAllContent(`answers/${productId}`).map((entry) => ({
        ...entry,
        data: answerPageSchema.parse(entry.frontmatter),
        product: productId,
        url: `/${productId}/${entry.slug}`,
      })),
    )
    .sort((a, b) => b.data.date.localeCompare(a.data.date) || a.url.localeCompare(b.url));
}

export type AnswerEntry = ReturnType<typeof getAnswerEntries>[number];
