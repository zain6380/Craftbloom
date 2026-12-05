import { products as demoProducts } from "../data/products.js";

const PRODUCT_IMAGE_BUCKET = "product-images";
const PRODUCT_COLUMNS =
  "id, slug, name, description, price, sale_price, category, stock_quantity, is_featured, is_active, is_published, image_url, image_path, created_at, updated_at";
const hasSupabaseValues = Boolean(
  import.meta.env.VITE_SUPABASE_URL?.trim() ||
    import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
);

async function getConfiguredSupabase() {
  if (!hasSupabaseValues) {
    return { client: null, configurationError: null };
  }

  const { supabase, supabaseConfigurationError } = await import("./supabase.js");
  return {
    client: supabase,
    configurationError: supabaseConfigurationError,
  };
}

async function requireAdminSupabase() {
  const { client, configurationError } = await getConfiguredSupabase();
  if (!client) {
    throw new Error(
      configurationError ??
        "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
    );
  }
  return client;
}

function mapProduct(row) {
  const regularPrice = Number(row.price);
  const salePrice =
    row.sale_price === null || row.sale_price === undefined
      ? null
      : Number(row.sale_price);

  return {
    ...row,
    price: salePrice ?? regularPrice,
    regularPrice,
    salePrice,
    image: row.image_url,
    imageAlt: row.name,
    stockQuantity: Number(row.stock_quantity),
    isFeatured: Boolean(row.is_featured),
    isActive: Boolean(row.is_active),
    isPublished: Boolean(row.is_published),
  };
}

async function uploadProductImage(client, productId, file) {
  const extensionByType = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const extension = extensionByType[file.type];

  if (!extension) {
    throw new Error("Choose a JPG, PNG, or WebP product image.");
  }

  const path = `products/${productId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await client.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  const { data } = client.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .getPublicUrl(path);

  return { path, url: data.publicUrl };
}

async function removeProductImage(client, path) {
  if (!path) return null;

  const { error } = await client.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .remove([path]);

  return error;
}

function toDatabaseProduct(values) {
  return {
    slug: values.slug.trim(),
    name: values.name.trim(),
    description: values.description.trim(),
    price: Number(values.price),
    sale_price:
      values.salePrice === "" || values.salePrice === null
        ? null
        : Number(values.salePrice),
    category: values.category,
    stock_quantity: Number(values.stockQuantity),
    is_featured: Boolean(values.isFeatured),
    is_active: Boolean(values.isActive),
    is_published: Boolean(values.isPublished),
  };
}

export async function getPublicProducts() {
  const { client, configurationError } = await getConfiguredSupabase();
  if (!client) {
    if (configurationError) throw new Error(configurationError);
    return demoProducts;
  }

  const { data, error } = await client
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map(mapProduct);
}

export async function getFeaturedProducts() {
  const { client, configurationError } = await getConfiguredSupabase();
  if (!client) {
    if (configurationError) throw new Error(configurationError);
    return demoProducts.filter((product) => product.isFeatured !== false);
  }

  const { data, error } = await client
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .eq("is_published", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map(mapProduct);
}

export async function getAdminProducts() {
  const client = await requireAdminSupabase();
  const { data, error } = await client
    .from("products")
    .select(PRODUCT_COLUMNS)
    .order("updated_at", { ascending: false });

  if (error) throw error;

  return data.map(mapProduct);
}

export async function getAdminProduct(id) {
  const client = await requireAdminSupabase();
  const { data, error } = await client
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;

  return data ? mapProduct(data) : null;
}

export async function createProduct(values) {
  const client = await requireAdminSupabase();
  const id = crypto.randomUUID();

  if (!values.imageFile) {
    throw new Error("Choose a product image before saving.");
  }

  const image = await uploadProductImage(client, id, values.imageFile);
  const { data, error } = await client
    .from("products")
    .insert({
      id,
      ...toDatabaseProduct(values),
      image_path: image.path,
      image_url: image.url,
    })
    .select(PRODUCT_COLUMNS)
    .single();

  if (error) {
    const cleanupError = await removeProductImage(client, image.path);
    if (cleanupError) {
      throw new Error(
        `${error.message} The uploaded image also could not be removed: ${cleanupError.message}`
      );
    }
    throw error;
  }

  return mapProduct(data);
}

export async function updateProduct(id, values, currentProduct) {
  const client = await requireAdminSupabase();
  let newImage = null;
  let data;

  try {
    if (values.imageFile) {
      newImage = await uploadProductImage(client, id, values.imageFile);
    }

    const { data: updatedProduct, error } = await client
      .from("products")
      .update({
        ...toDatabaseProduct(values),
        image_path: newImage?.path ?? currentProduct.image_path,
        image_url: newImage?.url ?? currentProduct.image_url,
      })
      .eq("id", id)
      .select(PRODUCT_COLUMNS)
      .single();

    if (error) throw error;

    data = updatedProduct;
  } catch (error) {
    if (newImage) {
      const cleanupError = await removeProductImage(client, newImage.path);
      if (cleanupError) {
        throw new Error(
          `${error.message} The replacement image also could not be removed: ${cleanupError.message}`
        );
      }
    }
    throw error;
  }

  let warning = null;
  if (newImage && currentProduct.image_path) {
    const cleanupError = await removeProductImage(
      client,
      currentProduct.image_path
    );
    if (cleanupError) {
      warning = `Product saved, but its previous image could not be removed: ${cleanupError.message}`;
    }
  }

  return { product: mapProduct(data), warning };
}

export async function deleteProduct(id) {
  const client = await requireAdminSupabase();
  const { data, error } = await client
    .from("products")
    .delete()
    .eq("id", id)
    .select("image_path")
    .single();

  if (error) throw error;

  const cleanupError = await removeProductImage(client, data.image_path);
  return {
    warning: cleanupError
      ? `Product deleted, but its image could not be removed: ${cleanupError.message}`
      : null,
  };
}
