import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Car from "@/models/Car";
import cloudinary from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/admin-auth";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(24, Math.max(1, Number(searchParams.get("limit") || 12)));
    const query: Record<string, unknown> = { published: { $ne: false }, availability: { $ne: "sold" } };

    const search = cleanText(searchParams.get("search"), 100);
    const make = cleanText(searchParams.get("make"), 60);
    const modelName = cleanText(searchParams.get("model"), 60);
    const year = Number(searchParams.get("year"));
    const minPrice = Number(searchParams.get("minPrice"));
    const maxPrice = Number(searchParams.get("maxPrice"));
    const fuelType = cleanText(searchParams.get("fuelType"), 30);
    const transmission = cleanText(searchParams.get("transmission"), 30);
    const bodyType = cleanText(searchParams.get("bodyType"), 30);
    const condition = cleanText(searchParams.get("condition"), 30);
    const maxMileage = Number(searchParams.get("maxMileage"));

    if (search) query.$text = { $search: search };
    if (make) query.make = new RegExp(`^${make}$`, "i");
    if (modelName) query.model = new RegExp(`^${modelName}$`, "i");
    if (Number.isFinite(year) && year > 0) query.year = year;
    if (Number.isFinite(minPrice) && minPrice >= 0) query.price = { ...(typeof query.price === "object" ? query.price as object : {}), $gte: minPrice };
    if (Number.isFinite(maxPrice) && maxPrice >= 0) query.price = { ...(typeof query.price === "object" ? query.price as object : {}), $lte: maxPrice };
    if (fuelType) query.fuelType = fuelType;
    if (transmission) query.transmission = transmission;
    if (bodyType) query.bodyType = bodyType;
    if (condition) query.condition = condition;
    if (Number.isFinite(maxMileage) && maxMileage >= 0) query.mileage = { $lte: maxMileage };

    const sortParam = searchParams.get("sort");
    const sort: Record<string, 1 | -1> =
      sortParam === "oldest" ? { createdAt: 1 } :
      sortParam === "priceAsc" ? { price: 1 } :
      sortParam === "priceDesc" ? { price: -1 } :
      { featured: -1, updatedAt: -1, createdAt: -1 };

    const [cars, total] = await Promise.all([
      Car.find(query).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
      Car.countDocuments(query),
    ]);

    return NextResponse.json(
      { cars, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Cars GET error:", error);
    return NextResponse.json({ message: "Unable to load vehicles." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await connectDB();
    const formData = await request.formData();
    const title = cleanText(formData.get("title"), 160);
    const make = cleanText(formData.get("make"), 60);
    const modelName = cleanText(formData.get("model"), 60);
    const year = Number(formData.get("year"));
    const price = Number(formData.get("price"));
    const mileage = Number(formData.get("mileage"));
    const fuelType = cleanText(formData.get("fuelType"), 30);
    const transmission = cleanText(formData.get("transmission"), 30);
    const bodyType = cleanText(formData.get("bodyType"), 30);
    const condition = cleanText(formData.get("condition"), 30);
    const location = cleanText(formData.get("location"), 120);
    const description = cleanText(formData.get("description"), 10000);
    const referenceNumber = cleanText(formData.get("referenceNumber"), 80);

    if (!title || !make || !modelName || !year || !Number.isFinite(price) || !Number.isFinite(mileage) || !location || !description || !referenceNumber) {
      return NextResponse.json({ message: "Please complete all required vehicle fields." }, { status: 400 });
    }

    const existingReference = await Car.findOne({ referenceNumber: new RegExp(`^${referenceNumber.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
    if (existingReference) return NextResponse.json({ message: "A vehicle with this reference number already exists." }, { status: 409 });

    const baseSlug = `${make}-${modelName}-${year}-${slugify(title)}`.replace(/-+/g, "-");
    let slug = slugify(baseSlug);
    let suffix = 2;
    while (await Car.exists({ slug })) slug = `${slugify(baseSlug)}-${suffix++}`;

    const features = String(formData.get("features") || "").split(",").map((item) => cleanText(item, 120)).filter(Boolean);
    const imageFiles = formData.getAll("images").filter((item): item is File => item instanceof File);
    if (imageFiles.length > 10) return NextResponse.json({ message: "A maximum of 10 vehicle images is allowed." }, { status: 400 });

    const images: Array<{ url: string; publicId: string; width: number; height: number; isPrimary: boolean }> = [];
    for (const [index, file] of imageFiles.entries()) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        return NextResponse.json({ message: "Only JPEG, PNG, and WebP images are supported." }, { status: 400 });
      }
      if (file.size > 8 * 1024 * 1024) return NextResponse.json({ message: "Each vehicle image must be 8 MB or smaller." }, { status: 400 });
      const buffer = Buffer.from(await file.arrayBuffer());
      const upload = await new Promise<{ secure_url: string; public_id: string; width: number; height: number }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "cars", resource_type: "image", transformation: [{ width: 1600, height: 1200, crop: "limit", quality: "auto", fetch_format: "auto" }] },
          (error, result) => error || !result ? reject(error) : resolve(result as unknown as { secure_url: string; public_id: string; width: number; height: number })
        );
        stream.end(buffer);
      });
      const primaryIndex = Number(formData.get("primaryImageIndex") || 0);
      images.push({ url: upload.secure_url, publicId: upload.public_id, width: upload.width, height: upload.height, isPrimary: index === primaryIndex });
    }

    const car = await Car.create({
      title, slug, make, model: modelName, year, price,
      negotiable: formData.get("negotiable") === "true",
      mileage, fuelType, transmission, engineCapacity: cleanText(formData.get("engineCapacity"), 40),
      bodyType, exteriorColor: cleanText(formData.get("exteriorColor"), 60),
      interiorColor: cleanText(formData.get("interiorColor"), 60),
      driveType: cleanText(formData.get("driveType"), 10),
      doors: Number(formData.get("doors") || 0) || undefined,
      seats: Number(formData.get("seats") || 0) || undefined,
      condition, location, description, features,
      registrationInfo: cleanText(formData.get("registrationInfo"), 300),
      referenceNumber, images,
      featured: formData.get("featured") === "true",
      published: formData.get("published") === "true",
      availability: ["available", "reserved", "sold"].includes(String(formData.get("availability"))) ? formData.get("availability") : "available",
    });

    return NextResponse.json({ message: "Vehicle created successfully.", car }, { status: 201 });
  } catch (error) {
    console.error("Car POST error:", error);
    return NextResponse.json({ message: "Unable to create vehicle." }, { status: 500 });
  }
}
