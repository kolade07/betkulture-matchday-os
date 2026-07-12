export {
  generateFacebookPost,
  generateGraphicBrief,
  generateIGCarousel,
  generateTikTokScript,
  generateWhatsAppTeaser,
  generateXThread,
} from "@/lib/atomise";

import { generateFacebookPost } from "@/lib/atomise";
import type { Article } from "@/lib/types";

export function generateCaptionPack(article: Article) {
  return `${generateFacebookPost(article)}

Caption variant: Keep the match read careful, local, and responsible.`;
}
