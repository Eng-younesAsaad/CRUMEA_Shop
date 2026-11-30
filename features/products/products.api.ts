import { z } from "zod";
import { type ApiProduct, type Product } from "./products.types";
import { ApiError, apiRequest, type ApiDiagnosticMode } from "@/lib/api/client";

const PRODUCT_IMAGE_MAP: Record<string, string> = {
  "croissant au beurre aop":
    "https://images.unsplash.com/photo-1555507036-ab1f4038024a?auto=format&fit=crop&w=600&q=80",
  "pain au chocolat grand cru":
    "https://images.unsplash.com/photo-1530610476181-d83430b64dcd?auto=format&fit=crop&w=600&q=80",
  "kouign-amann fleur de sel":
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
  "tarte au citron meringuée":
    "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=600&q=80",
  "paris-brest praliné noisette":
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
  "baguette tradition au levain":
    "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=600&q=80",
  "miche de campagne seigle & noix":
    "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=600&q=80",
  "coffret macarons signature":
    "https://images.unsplash.com/photo-1548848221-0c2e497ed557?auto=format&fit=crop&w=600&q=80",
  viennoiserie:
    "https://images.unsplash.com/photo-1555507036-ab1f4038024a?auto=format&fit=crop&w=600&q=80",
  "tarts & cakes":
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
  "artisan breads":
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
  cookies:
    "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80",
  biscuits:
    "https://images.unsplash.com/photo-1597733336794-12d05021d510?auto=format&fit=crop&w=600&q=80",
  brownies:
    "https://images.unsplash.com/photo-1607920591413-4ec007e70023?auto=format&fit=crop&w=600&q=80",
  pastries:
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
  cakes:
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
  "gift boxes":
    "https://images.unsplash.com/photo-1548848221-0c2e497ed557?auto=format&fit=crop&w=600&q=80",
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80";

export const productDtoSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  priceCents: z.number(),
  price: z.number(),
  image: z.string(),
  inStock: z.boolean(),
  categoryId: z.number(),
  category: z.string(),
  categorySlug: z.string(),
});

export type ProductDto = z.infer<typeof productDtoSchema>;

export function resolveProductImage(title: string, category: string): string {
  const directMatch = PRODUCT_IMAGE_MAP[title.toLowerCase().trim()];
  if (directMatch) return directMatch;

  const categoryMatch = PRODUCT_IMAGE_MAP[category.toLowerCase().trim()];
  if (categoryMatch) return categoryMatch;

  return FALLBACK_IMAGE;
}

function generateProductDescription(name: string, category: string): string {
  return `Artisanal ${name.toLowerCase()} from our ${category.toLowerCase()} tray, handcrafted in our Parisian atelier with churned Brittany butter, stone-ground Normandy flour, and pure Bourbon vanilla.`;
}

export function normalizeApiProduct(apiItem: ApiProduct): Product {
  return {
    id: apiItem.id,
    name: apiItem.title,
    category: apiItem.category_name,
    price: Math.round((apiItem.price_cents / 100) * 100) / 100,
    image: resolveProductImage(apiItem.title, apiItem.category_name),
    description: generateProductDescription(
      apiItem.title,
      apiItem.category_name
    ),
    inStock: apiItem.in_stock,
  };
}

function mapDtoToProduct(dto: ProductDto): Product {
  const isRemote =
    dto.image.startsWith("http://") || dto.image.startsWith("https://");
  return {
    id: dto.id,
    name: dto.name,
    category: dto.category,
    price: dto.price,
    image: isRemote ? dto.image : resolveProductImage(dto.name, dto.category),
    description:
      dto.description.trim().length > 0
        ? dto.description
        : generateProductDescription(dto.name, dto.category),
    inStock: dto.inStock,
  };
}

export async function getProducts(
  mode: ApiDiagnosticMode = "normal"
): Promise<Product[]> {
  const dtos = await apiRequest("/api/products", z.array(productDtoSchema), {
    modeOverride: mode,
  });
  return dtos.map(mapDtoToProduct);
}

export async function getProductById(
  id: number | string,
  mode: ApiDiagnosticMode = "normal"
): Promise<Product | null> {
  const numericId = typeof id === "number" ? id : parseInt(id, 10);
  if (Number.isNaN(numericId) || numericId <= 0) return null;

  try {
    const dto = await apiRequest(
      `/api/products/${numericId}`,
      productDtoSchema,
      { modeOverride: mode }
    );
    return mapDtoToProduct(dto);
  } catch (error) {
    if (mode === "fail") throw error;
    if (error instanceof ApiError && error.statusCode === 404) return null;
    try {
      const all = await getProducts(mode);
      return all.find((p) => p.id === numericId) ?? null;
    } catch {
      return null;
    }
  }
}
