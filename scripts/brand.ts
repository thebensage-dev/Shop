import sharp from "sharp";
import { logoSvg } from "@thebensage-dev/ui";
import {
  adminClient,
  adminToken,
  check,
  fail,
  storeDomain,
  upload,
  type UserErrors,
} from "./admin.ts";

const COLOURS = {
  primary: "#2f6ae0",
  primaryHover: "#2557c0",
  background: "#f7f8fa",
  surface: "#ffffff",
  text: "#1e1f22",
  muted: "#5f6470",
  border: "#e2e5ea",
  borderStrong: "#cbd0d8",
  critical: "#c8364a",
  success: "#118555",
  warning: "#f0b429",
};

async function wordmark(name: string) {
  const mark = logoSvg().replace("<svg ", '<svg x="0" y="0" width="64" height="64" ');
  const text = name.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const width = 64 + 20 + Math.ceil(text.length * 21);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="64" viewBox="0 0 ${width} 64">
    ${mark}
    <text x="84" y="44" font-family="IBM Plex Sans, Segoe UI, Helvetica, Arial, sans-serif"
      font-size="36" font-weight="600" fill="${COLOURS.text}">${text}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).trim({ threshold: 0 }).png({ compressionLevel: 9 }).toBuffer();
}

const domain = storeDomain();
const admin = adminClient(domain, await adminToken(domain));

const { shop, checkoutProfiles } = await admin<{
  shop: { name: string };
  checkoutProfiles: { nodes: { id: string; name: string }[] };
}>(`
  {
    shop {
      name
    }
    checkoutProfiles(first: 1, query: "is_published:true") {
      nodes {
        id
        name
      }
    }
  }
`);
const profile = checkoutProfiles.nodes[0];
if (!profile) fail("The store has no published checkout profile.");
console.log(`Branding "${profile.name}" on ${domain}…`);
const png = await wordmark(shop.name);
const source = await upload(admin, { filename: "checkout-logo.png", png });
const created = await admin<{ fileCreate: UserErrors & { files: { id: string }[] } }>(
  `
    mutation Logo($files: [FileCreateInput!]!) {
      fileCreate(files: $files) {
        files {
          id
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
  { files: [{ originalSource: source, contentType: "IMAGE", alt: `${shop.name} logo` }] },
);
check("Creating the logo file", created.fileCreate);
const logoId = created.fileCreate.files[0].id;
for (let attempt = 0; ; attempt++) {
  const { node } = await admin<{ node: { fileStatus: string } | null }>(
    `
      query Status($id: ID!) {
        node(id: $id) {
          ... on MediaImage {
            fileStatus
          }
        }
      }
    `,
    { id: logoId },
  );
  if (node?.fileStatus === "READY") break;
  if (node?.fileStatus === "FAILED") fail("Shopify couldn't process the logo.");
  if (attempt > 30) fail("The logo is still processing after 30 seconds; run this again.");
  await new Promise((resolve) => setTimeout(resolve, 1000));
}

const button = {
  background: COLOURS.primary,
  text: "#ffffff",
  border: COLOURS.primary,
  accent: COLOURS.primary,
  hover: { background: COLOURS.primaryHover, text: "#ffffff", border: COLOURS.primaryHover },
};
const scheme = (background: string) => ({
  base: {
    background,
    text: COLOURS.text,
    border: COLOURS.border,
    icon: COLOURS.muted,
    accent: COLOURS.primary,
    decorative: COLOURS.primary,
  },
  control: {
    background: COLOURS.surface,
    text: COLOURS.text,
    border: COLOURS.borderStrong,
    accent: COLOURS.primary,
    selected: { background: "#edf3fe", border: COLOURS.primary, accent: COLOURS.primary },
  },
  primaryButton: button,
  secondaryButton: {
    background: COLOURS.surface,
    text: COLOURS.text,
    border: COLOURS.borderStrong,
    accent: COLOURS.primary,
    hover: { background: COLOURS.background, text: COLOURS.text, border: COLOURS.borderStrong },
  },
});

const result = await admin<{ checkoutBrandingUpsert: UserErrors }>(
  `
    mutation Brand($id: ID!, $input: CheckoutBrandingInput!) {
      checkoutBrandingUpsert(checkoutProfileId: $id, checkoutBrandingInput: $input) {
        userErrors {
          field
          message
        }
      }
    }
  `,
  {
    id: profile.id,
    input: {
      designSystem: {
        colors: {
          global: {
            brand: COLOURS.primary,
            accent: COLOURS.primary,
            critical: COLOURS.critical,
            success: COLOURS.success,
            warning: COLOURS.warning,
            info: COLOURS.primary,
            decorative: COLOURS.primary,
          },
          schemes: { scheme1: scheme(COLOURS.surface), scheme2: scheme(COLOURS.background) },
        },
        typography: {
          primary: {
            shopifyFontGroup: { name: "IBM Plex Sans", baseWeight: 400, boldWeight: 600 },
          },
          secondary: {
            shopifyFontGroup: { name: "IBM Plex Sans", baseWeight: 400, boldWeight: 600 },
          },
        },
        cornerRadius: { small: 4, base: 8, large: 12 },
      },
      customizations: {
        header: {
          logo: { image: { mediaImageId: logoId }, maxWidth: 260 },
          alignment: "START",
          colorScheme: "COLOR_SCHEME1",
        },
        main: { colorScheme: "COLOR_SCHEME1" },
        orderSummary: { colorScheme: "COLOR_SCHEME2" },
        primaryButton: { cornerRadius: "BASE" },
        secondaryButton: { cornerRadius: "BASE" },
        control: { cornerRadius: "BASE" },
      },
    },
  },
);
check("Saving the checkout branding", result.checkoutBrandingUpsert);

const old = await admin<{ files: { nodes: { id: string; alt: string | null }[] } }>(/* GraphQL */ `
  query OldLogos {
    files(first: 50, query: "media_type:IMAGE") {
      nodes {
        id
        alt
      }
    }
  }
`);
const stale = old.files.nodes
  .filter((file) => file.alt === `${shop.name} logo` && file.id !== logoId)
  .map((file) => file.id);
if (stale.length) {
  const removed = await admin<{ fileDelete: UserErrors }>(
    `
      mutation RemoveOldLogos($ids: [ID!]!) {
        fileDelete(fileIds: $ids) {
          userErrors {
            field
            message
          }
        }
      }
    `,
    { ids: stale },
  );
  check("Removing earlier logos", removed.fileDelete);
}
console.log("\n✔ Checkout branded. Open a checkout from the site to see it.");
