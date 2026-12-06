import { Router } from 'express';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Product } from '../models/Product.js';
import { productListQuerySchema } from '../validators/schemas.js';

const router = Router();

const LOOKBOOK_METADATA = [
  {
    index: 0,
    code: '01 / 05',
    title: 'ALPINE HEAVYWEIGHT',
    subtitle: 'Bergen 780 GSM Camel Overcoat over Alder 520 GSM Hoodie & Merino Knit',
    thermalRange: '-10°C TO 5°C',
    heroImage: '/images/runway-01.webp',
    productSlugs: [
      'bergen-double-faced-wool-overcoat',
      'alder-520-gsm-loopback-hoodie',
      'soren-extra-fine-merino-rib-sweater',
    ],
  },
  {
    index: 1,
    code: '02 / 05',
    title: 'HIGHLAND THERMAL KNIT',
    subtitle: 'Valen Merino Balaclava, Thermal Knit Layer & Oslo Boiled Wool Field Jacket',
    thermalRange: '-15°C TO 2°C',
    heroImage: '/images/runway-02.webp',
    productSlugs: [
      'valen-merino-ribbed-balaclava',
      'lune-thermal-merino-mock-neck',
      'oslo-belted-wool-field-jacket',
    ],
  },
  {
    index: 2,
    code: '03 / 05',
    title: 'STONE OVERCOAT ARCHITECTURE',
    subtitle: 'Double-Faced Wool Overcoat over 12-Gauge Merino Mock-Neck',
    thermalRange: '-8°C TO 8°C',
    heroImage: '/images/runway-03.webp',
    productSlugs: [
      'bergen-double-faced-wool-overcoat',
      'lune-thermal-merino-mock-neck',
    ],
  },
  {
    index: 3,
    code: '04 / 05',
    title: 'OBSIDIAN STORM SHELL',
    subtitle: 'Svalbard 700-Fill Down Puffer over Nord 520 GSM Raglan Zip Hoodie',
    thermalRange: '-18°C TO 0°C',
    heroImage: '/images/runway-04.webp',
    productSlugs: [
      'svalbard-700-fill-down-puffer',
      'nord-520-gsm-raglan-zip-hoodie',
    ],
  },
  {
    index: 4,
    code: '05 / 05',
    title: 'IVORY MERINO MONOLITH',
    subtitle: 'Elda Cable-Knit Turtleneck, Alta Bouclé Scarf & Bram Fisherman Beanie',
    thermalRange: '-12°C TO 4°C',
    heroImage: '/images/runway-05.webp',
    productSlugs: [
      'elda-cable-knit-undyed-turtleneck',
      'alta-oversized-boucle-wool-scarf',
      'bram-cashmere-merino-fisherman-beanie',
    ],
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const query = productListQuerySchema.parse(req.query);
    const filter: Record<string, unknown> = {};

    if (query.category) {
      filter.category = query.category;
    }
    if (query.featured !== undefined) {
      filter.featured = query.featured;
    }
    if (query.inStock) {
      filter.totalStock = { $gt: 0 };
    }
    if (query.size) {
      filter.sizes = {
        $elemMatch: { label: query.size, stock: { $gt: 0 } },
      };
    }
    if (query.color) {
      filter['colors.name'] = new RegExp(`^${escapeRegex(query.color)}$`, 'i');
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (query.minPrice !== undefined) priceFilter.$gte = query.minPrice;
      if (query.maxPrice !== undefined) priceFilter.$lte = query.maxPrice;
      filter.price = priceFilter;
    }
    if (query.q) {
      const rx = new RegExp(escapeRegex(query.q), 'i');
      filter.$or = [
        { title: rx },
        { subtitle: rx },
        { description: rx },
        { category: rx },
        { tags: rx },
        { 'fabricSpec.material': rx },
        { 'fabricSpec.gsm': rx },
      ];
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      featured: { featured: -1, createdAt: -1 },
      newest: { isNewArrival: -1, createdAt: -1 },
      price_asc: { price: 1, createdAt: -1 },
      price_desc: { price: -1, createdAt: -1 },
    };

    const skip = (query.page - 1) * query.limit;

    const [items, total, categoryFacets] = await Promise.all([
      Product.find(filter)
        .sort(sortMap[query.sort])
        .skip(skip)
        .limit(query.limit)
        .lean(),
      Product.countDocuments(filter),
      Product.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const facets: Record<string, number> = {};
    for (const f of categoryFacets) {
      facets[f._id] = f.count;
    }

    res.json({
      success: true,
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.max(1, Math.ceil(total / query.limit)),
      },
      facets,
    });
  })
);

router.get(
  '/lookbooks',
  asyncHandler(async (_req, res) => {
    const allSlugs = Array.from(
      new Set(LOOKBOOK_METADATA.flatMap((m) => m.productSlugs))
    );
    const products = await Product.find({ slug: { $in: allSlugs } }).lean();
    const bySlug = new Map(products.map((p) => [p.slug, p]));

    const looks = LOOKBOOK_METADATA.map((meta) => ({
      index: meta.index,
      code: meta.code,
      title: meta.title,
      subtitle: meta.subtitle,
      thermalRange: meta.thermalRange,
      heroImage: meta.heroImage,
      pieces: meta.productSlugs
        .map((slug) => bySlug.get(slug))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    }));

    res.json({
      success: true,
      looks,
    });
  })
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({ slug: String(req.params.slug).toLowerCase() }).lean();
    if (!product) {
      throw new AppError(404, 'Garment not found.');
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    })
      .limit(4)
      .lean();

    res.json({
      success: true,
      product,
      related,
    });
  })
);

export default router;
