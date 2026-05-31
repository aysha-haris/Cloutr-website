import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Lock, Unlock, ExternalLink, Check, Trash2, Save,
  ShieldCheck, Loader2, DollarSign, Plus, Tag, ImageIcon,
  Pencil, LayoutGrid, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PRODUCTS, CATEGORIES } from "@/lib/data";
import {
  useGetAffiliateLinks, getGetAffiliateLinksQueryKey,
  useUpsertAffiliateLink, useDeleteAffiliateLink,
  useGetProductOverrides, getGetProductOverridesQueryKey,
  useUpsertProductOverride, useDeleteProductOverride,
  useGetCategories, getGetCategoriesQueryKey,
  useUpsertCategory, useDeleteCategory,
} from "@workspace/api-client-react";
import { isAdminAuthed, setAdminAuthed } from "@/lib/affiliateStore";
import { useToast } from "@/hooks/use-toast";

const ADMIN_PASSWORD = "cloutr2024";

function isValidUrl(url: string): boolean {
  if (!url) return true;
  try { new URL(url); return true; } catch { return false; }
}
function isValidAmazonUrl(url: string): boolean {
  if (!url) return true;
  try {
    const u = new URL(url);
    return u.hostname.includes("amazon.") || u.hostname.includes("amzn.");
  } catch { return false; }
}

interface ProductDraft {
  title: string;
  category: string;
  imageUrl: string;
  price: string;
  affiliateUrl: string;
}

interface CategoryDraft {
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: string;
}

// ─── Login Screen ────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const attempt = () => {
    if (password === ADMIN_PASSWORD) { onLogin(); }
    else {
      setError(true);
      setTimeout(() => setError(false), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm bg-card rounded-[24px] border border-border shadow-xl p-8 text-center"
      >
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <Lock className="w-6 h-6 text-primary" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-foreground mb-1">Admin Access</h1>
        <p className="text-sm text-muted-foreground mb-6">Enter your password to manage your site.</p>
        <div className="flex flex-col gap-3">
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && attempt()}
            className={`h-11 rounded-full text-center border-primary/20 focus-visible:ring-primary/30 transition-all ${error ? "border-red-400 bg-red-50 animate-pulse" : ""}`}
          />
          {error && <p className="text-xs text-red-500">Incorrect password. Try again.</p>}
          <Button onClick={attempt} className="h-11 rounded-full bg-primary hover:bg-primary/90 text-white">
            Sign In
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Products Tab ─────────────────────────────────────────────────────────────
function ProductsTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: overrides = [], isLoading: overridesLoading } = useGetProductOverrides({
    query: { queryKey: getGetProductOverridesQueryKey() },
  });
  const { data: links = [], isLoading: linksLoading } = useGetAffiliateLinks({
    query: { queryKey: getGetAffiliateLinksQueryKey() },
  });
  const { data: dbCategories = [] } = useGetCategories({
    query: { queryKey: getGetCategoriesQueryKey() },
  });

  const [drafts, setDrafts] = useState<Record<number, ProductDraft>>({});
  const [saved, setSaved] = useState<Record<number, boolean>>({});

  const allCategories = [
    ...CATEGORIES,
    ...dbCategories.filter((d) => !CATEGORIES.find((c) => c.id === d.id)).map((d) => ({
      id: d.id, name: d.name, image: d.imageUrl || "", description: d.description || "",
    })),
  ];

  useEffect(() => {
    setDrafts((prev) => {
      const next = { ...prev };
      PRODUCTS.forEach((p) => {
        if (p.id in next) return;
        const override = overrides.find((o) => o.productId === p.id);
        const link = links.find((l) => l.productId === p.id);
        next[p.id] = {
          title: override?.title || "",
          category: override?.category || "",
          imageUrl: override?.imageUrl || "",
          price: link?.price != null ? String(link.price) : "",
          affiliateUrl: link?.url || "",
        };
      });
      return next;
    });
  }, [overrides, links]);

  const upsertProduct = useUpsertProductOverride({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetProductOverridesQueryKey() }) },
  });
  const deleteProduct = useDeleteProductOverride({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetProductOverridesQueryKey() }) },
  });
  const upsertLink = useUpsertAffiliateLink({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetAffiliateLinksQueryKey() }) },
  });
  const deleteLink = useDeleteAffiliateLink({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetAffiliateLinksQueryKey() }) },
  });

  const getDraft = (id: number): ProductDraft =>
    drafts[id] ?? { title: "", category: "", imageUrl: "", price: "", affiliateUrl: "" };

  const setField = (id: number, field: keyof ProductDraft, value: string) => {
    setDrafts((prev) => ({ ...prev, [id]: { ...getDraft(id), ...prev[id], [field]: value } }));
  };

  const getSavedDraft = (id: number): ProductDraft => {
    const override = overrides.find((o) => o.productId === id);
    const link = links.find((l) => l.productId === id);
    return {
      title: override?.title || "",
      category: override?.category || "",
      imageUrl: override?.imageUrl || "",
      price: link?.price != null ? String(link.price) : "",
      affiliateUrl: link?.url || "",
    };
  };

  const handleSave = async (productId: number) => {
    const draft = getDraft(productId);
    const title = draft.title.trim();
    const category = draft.category.trim();
    const imageUrl = draft.imageUrl.trim();
    const price = draft.price.trim() ? parseFloat(draft.price) : null;
    const affiliateUrl = draft.affiliateUrl.trim();

    if (affiliateUrl && !isValidAmazonUrl(affiliateUrl)) {
      toast({ description: "Affiliate URL must be an Amazon link.", variant: "destructive" });
      return;
    }
    if (imageUrl && !isValidUrl(imageUrl)) {
      toast({ description: "Photo URL is not a valid URL.", variant: "destructive" });
      return;
    }
    if (draft.price && (isNaN(price!) || price! <= 0)) {
      toast({ description: "Enter a valid price.", variant: "destructive" });
      return;
    }

    const hasProductData = !!(title || category || imageUrl);
    const hasLinkData = !!(affiliateUrl || price != null);
    const existingOverride = overrides.find((o) => o.productId === productId);
    const existingLink = links.find((l) => l.productId === productId);

    const calls: Promise<unknown>[] = [];

    if (hasProductData) {
      calls.push(new Promise((res, rej) =>
        upsertProduct.mutate({ productId, data: { title: title || null, category: category || null, imageUrl: imageUrl || null } }, { onSuccess: res, onError: rej })
      ));
    } else if (existingOverride) {
      calls.push(new Promise((res, rej) =>
        deleteProduct.mutate({ productId }, { onSuccess: res, onError: rej })
      ));
    }

    if (hasLinkData) {
      calls.push(new Promise((res, rej) =>
        upsertLink.mutate({ productId, data: { url: affiliateUrl || "", price } }, { onSuccess: res, onError: rej })
      ));
    } else if (existingLink) {
      calls.push(new Promise((res, rej) =>
        deleteLink.mutate({ productId }, { onSuccess: res, onError: rej })
      ));
    }

    try {
      await Promise.all(calls);
      setSaved((prev) => ({ ...prev, [productId]: true }));
      setTimeout(() => setSaved((prev) => ({ ...prev, [productId]: false })), 2000);
      toast({ description: "Product saved!" });
    } catch {
      toast({ description: "Failed to save.", variant: "destructive" });
    }
  };

  const handleReset = (productId: number) => {
    const saved = getSavedDraft(productId);
    setDrafts((prev) => ({ ...prev, [productId]: saved }));
  };

  const isLoading = overridesLoading || linksLoading;
  const configuredCount = new Set([...overrides.map((o) => o.productId), ...links.map((l) => l.productId)]).size;

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">
        {isLoading ? "Loading..." : `${configuredCount} of ${PRODUCTS.length} products have overrides.`}
      </p>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3 mb-6 text-sm text-amber-800 flex items-start gap-3">
        <span className="mt-0.5 shrink-0">💡</span>
        <span>
          Override any product's <strong>name, category, photo URL, price, or Amazon link</strong>. Leave blank to keep the default. Changes save to the database instantly.
        </span>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {PRODUCTS.map((product, i) => {
            const override = overrides.find((o) => o.productId === product.id);
            const link = links.find((l) => l.productId === product.id);
            const draft = getDraft(product.id);
            const savedDraft = getSavedDraft(product.id);
            const isDirty = JSON.stringify(draft) !== JSON.stringify(savedDraft);
            const hasOverride = !!(override || link);
            const displayImage = draft.imageUrl || override?.imageUrl || product.image;
            const displayTitle = draft.title || override?.title || product.title;
            const displayCat = draft.category || override?.category || product.category;
            const displayPrice = draft.price || (link?.price != null ? String(link.price) : String(product.price));
            const isSaving = upsertProduct.isPending || upsertLink.isPending;

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.02 }}
                className="bg-card border border-border rounded-2xl overflow-hidden"
              >
                {/* Header row */}
                <div className="flex items-center gap-3 p-4 border-b border-border/50 bg-muted/20">
                  <div className="relative shrink-0">
                    <img
                      src={displayImage}
                      alt={displayTitle}
                      className="w-10 h-10 rounded-xl object-cover bg-muted"
                      onError={(e) => { (e.target as HTMLImageElement).src = product.image; }}
                    />
                    <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white ${hasOverride ? "bg-emerald-400" : "bg-muted-foreground/30"}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-foreground truncate">{displayTitle}</p>
                    <p className="text-xs text-muted-foreground capitalize">{displayCat} · ${parseFloat(displayPrice || "0").toFixed(2)}</p>
                  </div>
                  {isDirty && (
                    <span className="text-xs text-amber-600 font-medium bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">unsaved</span>
                  )}
                </div>

                {/* Edit fields */}
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {/* Name */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <Pencil className="w-3 h-3" /> Product Name
                    </label>
                    <Input
                      value={draft.title}
                      onChange={(e) => setField(product.id, "title", e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSave(product.id)}
                      placeholder={product.title}
                      className="h-9 rounded-xl text-xs border-primary/20 focus-visible:ring-primary/30"
                    />
                  </div>

                  {/* Category */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <Tag className="w-3 h-3" /> Category
                    </label>
                    <select
                      value={draft.category}
                      onChange={(e) => setField(product.id, "category", e.target.value)}
                      className="h-9 rounded-xl text-xs border border-primary/20 bg-background px-3 focus:outline-none focus:ring-2 focus:ring-primary/30 capitalize"
                    >
                      <option value="">— keep default ({product.category}) —</option>
                      {allCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Price */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <DollarSign className="w-3 h-3" /> Price Override
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.price}
                        onChange={(e) => setField(product.id, "price", e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSave(product.id)}
                        placeholder={product.price.toFixed(2)}
                        className="h-9 rounded-xl text-xs pl-8 border-primary/20 focus-visible:ring-primary/30"
                      />
                    </div>
                  </div>

                  {/* Photo URL */}
                  <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" /> Photo URL
                    </label>
                    <Input
                      value={draft.imageUrl}
                      onChange={(e) => setField(product.id, "imageUrl", e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSave(product.id)}
                      placeholder="https://... (paste any image URL)"
                      className={`h-9 rounded-xl text-xs border-primary/20 focus-visible:ring-primary/30 ${draft.imageUrl && !isValidUrl(draft.imageUrl) ? "border-red-300 bg-red-50" : ""}`}
                    />
                  </div>

                  {/* Affiliate URL */}
                  <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" /> Amazon Affiliate URL
                    </label>
                    <div className="relative">
                      <Input
                        value={draft.affiliateUrl}
                        onChange={(e) => setField(product.id, "affiliateUrl", e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSave(product.id)}
                        placeholder="https://www.amazon.com/dp/... or amzn.to/..."
                        className={`h-9 rounded-xl text-xs pr-8 border-primary/20 focus-visible:ring-primary/30 ${draft.affiliateUrl && !isValidAmazonUrl(draft.affiliateUrl) ? "border-red-300 bg-red-50" : ""}`}
                      />
                      {link?.url && draft.affiliateUrl === link.url && (
                        <a href={link.url} target="_blank" rel="noopener noreferrer"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-4 pb-4 flex items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleSave(product.id)}
                      disabled={!isDirty || isSaving}
                      className={`rounded-full h-8 px-4 text-xs gap-1.5 transition-all ${saved[product.id] ? "bg-emerald-500 hover:bg-emerald-500 text-white" : "bg-primary hover:bg-primary/90 text-white"}`}
                    >
                      {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : saved[product.id] ? <Check className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                      {saved[product.id] ? "Saved" : "Save"}
                    </Button>
                    {isDirty && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleReset(product.id)}
                        className="rounded-full h-8 px-3 text-xs text-muted-foreground"
                      >
                        <X className="w-3 h-3 mr-1" /> Discard
                      </Button>
                    )}
                  </div>
                  {hasOverride && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={async () => {
                        if (override) deleteProduct.mutate({ productId: product.id });
                        if (link) deleteLink.mutate({ productId: product.id });
                        setDrafts((prev) => ({ ...prev, [product.id]: { title: "", category: "", imageUrl: "", price: "", affiliateUrl: "" } }));
                        toast({ description: "All overrides removed." });
                      }}
                      className="rounded-full h-8 w-8 p-0 text-muted-foreground hover:text-red-500 hover:bg-red-50"
                      title="Remove all overrides"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Categories Tab ───────────────────────────────────────────────────────────
function CategoriesTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: dbCategories = [], isLoading } = useGetCategories({
    query: { queryKey: getGetCategoriesQueryKey() },
  });

  const [drafts, setDrafts] = useState<Record<string, CategoryDraft>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [addingNew, setAddingNew] = useState(false);
  const [newId, setNewId] = useState("");
  const [newDraft, setNewDraft] = useState<CategoryDraft>({ name: "", description: "", imageUrl: "", sortOrder: "" });
  const newNameRef = useRef<HTMLInputElement>(null);

  const upsert = useUpsertCategory({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() }) },
  });
  const remove = useDeleteCategory({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() }) },
  });

  // Merged list: defaults + custom DB categories
  const defaultIds = CATEGORIES.map((c) => c.id);
  const mergedList = [
    ...CATEGORIES.map((c) => {
      const db = dbCategories.find((d) => d.id === c.id);
      return { id: c.id, defaultName: c.name, defaultDesc: c.description, defaultImage: c.image, db, isDefault: true };
    }),
    ...dbCategories
      .filter((d) => !defaultIds.includes(d.id))
      .map((d) => ({ id: d.id, defaultName: "", defaultDesc: "", defaultImage: "", db: d, isDefault: false })),
  ];

  useEffect(() => {
    setDrafts((prev) => {
      const next = { ...prev };
      mergedList.forEach(({ id, defaultName, defaultDesc, defaultImage, db }) => {
        if (id in next) return;
        next[id] = {
          name: db?.name || defaultName,
          description: db?.description || defaultDesc,
          imageUrl: db?.imageUrl || defaultImage,
          sortOrder: db?.sortOrder != null ? String(db.sortOrder) : "0",
        };
      });
      return next;
    });
  }, [dbCategories]);

  const getDraft = (id: string): CategoryDraft =>
    drafts[id] ?? { name: "", description: "", imageUrl: "", sortOrder: "0" };

  const setField = (id: string, field: keyof CategoryDraft, value: string) => {
    setDrafts((prev) => ({ ...prev, [id]: { ...getDraft(id), ...prev[id], [field]: value } }));
  };

  const getSaved = (item: typeof mergedList[0]): CategoryDraft => ({
    name: item.db?.name || item.defaultName,
    description: item.db?.description || item.defaultDesc,
    imageUrl: item.db?.imageUrl || item.defaultImage,
    sortOrder: item.db?.sortOrder != null ? String(item.db.sortOrder) : "0",
  });

  const handleSave = (categoryId: string) => {
    const draft = getDraft(categoryId);
    if (!draft.name.trim()) {
      toast({ description: "Category name is required.", variant: "destructive" });
      return;
    }
    if (draft.imageUrl && !isValidUrl(draft.imageUrl)) {
      toast({ description: "Image URL is not valid.", variant: "destructive" });
      return;
    }
    upsert.mutate(
      { categoryId, data: { name: draft.name.trim(), description: draft.description.trim() || null, imageUrl: draft.imageUrl.trim() || null, sortOrder: parseInt(draft.sortOrder) || 0 } },
      {
        onSuccess: () => {
          setSaved((prev) => ({ ...prev, [categoryId]: true }));
          setTimeout(() => setSaved((prev) => ({ ...prev, [categoryId]: false })), 2000);
          toast({ description: "Category saved!" });
        },
        onError: () => toast({ description: "Failed to save.", variant: "destructive" }),
      }
    );
  };

  const handleAddNew = () => {
    if (!newId.trim() || !newDraft.name.trim()) {
      toast({ description: "Slug and name are required.", variant: "destructive" });
      return;
    }
    const slug = newId.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    if (!slug) { toast({ description: "Invalid slug.", variant: "destructive" }); return; }

    upsert.mutate(
      { categoryId: slug, data: { name: newDraft.name.trim(), description: newDraft.description.trim() || null, imageUrl: newDraft.imageUrl.trim() || null, sortOrder: parseInt(newDraft.sortOrder) || 0 } },
      {
        onSuccess: () => {
          setAddingNew(false);
          setNewId("");
          setNewDraft({ name: "", description: "", imageUrl: "", sortOrder: "" });
          toast({ description: "Category added!" });
        },
        onError: () => toast({ description: "Failed to add category.", variant: "destructive" }),
      }
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          {isLoading ? "Loading..." : `${mergedList.length} categories (${dbCategories.length} with DB overrides)`}
        </p>
        <Button
          size="sm"
          onClick={() => { setAddingNew(true); setTimeout(() => newNameRef.current?.focus(), 50); }}
          className="rounded-full h-8 px-3 text-xs bg-primary hover:bg-primary/90 text-white gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Add Category
        </Button>
      </div>

      {/* Add new form */}
      {addingNew && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary/5 border border-primary/20 rounded-2xl p-5 mb-4"
        >
          <h3 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-primary" /> New Category
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Slug (URL ID) *</label>
              <Input
                value={newId}
                onChange={(e) => setNewId(e.target.value)}
                placeholder="e.g. wellness"
                className="h-9 rounded-xl text-xs border-primary/20"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Name *</label>
              <Input
                ref={newNameRef}
                value={newDraft.name}
                onChange={(e) => setNewDraft((p) => ({ ...p, name: e.target.value }))}
                placeholder="Display name"
                className="h-9 rounded-xl text-xs border-primary/20"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Description</label>
              <Input
                value={newDraft.description}
                onChange={(e) => setNewDraft((p) => ({ ...p, description: e.target.value }))}
                placeholder="Short tagline"
                className="h-9 rounded-xl text-xs border-primary/20"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-muted-foreground">Sort Order</label>
              <Input
                type="number"
                value={newDraft.sortOrder}
                onChange={(e) => setNewDraft((p) => ({ ...p, sortOrder: e.target.value }))}
                placeholder="0"
                className="h-9 rounded-xl text-xs border-primary/20"
              />
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-xs font-medium text-muted-foreground">Image URL</label>
              <Input
                value={newDraft.imageUrl}
                onChange={(e) => setNewDraft((p) => ({ ...p, imageUrl: e.target.value }))}
                placeholder="https://... (category header image)"
                className="h-9 rounded-xl text-xs border-primary/20"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAddNew} disabled={upsert.isPending}
              className="rounded-full h-8 px-4 text-xs bg-primary hover:bg-primary/90 text-white gap-1.5">
              {upsert.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save Category
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAddingNew(false)}
              className="rounded-full h-8 px-3 text-xs text-muted-foreground">
              Cancel
            </Button>
          </div>
        </motion.div>
      )}

      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3 mb-6 text-sm text-amber-800 flex items-start gap-3">
        <span className="mt-0.5 shrink-0">💡</span>
        <span>
          Edit <strong>name, description, and photo</strong> for any category. Default categories (pre-built) can be customized but not deleted. Custom categories you add can be deleted.
        </span>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {mergedList.map((item, i) => {
            const draft = getDraft(item.id);
            const savedD = getSaved(item);
            const isDirty = JSON.stringify(draft) !== JSON.stringify(savedD);
            const previewImage = draft.imageUrl || item.db?.imageUrl || item.defaultImage;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
                className="bg-card border border-border rounded-2xl overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-center gap-3 p-4 border-b border-border/50 bg-muted/20">
                  <div className="relative shrink-0">
                    {previewImage ? (
                      <img src={previewImage} alt={draft.name} className="w-10 h-10 rounded-xl object-cover bg-muted" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <LayoutGrid className="w-5 h-5 text-primary/50" />
                      </div>
                    )}
                    <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white ${item.db ? "bg-emerald-400" : "bg-muted-foreground/30"}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-foreground">{draft.name || item.defaultName}</p>
                    <p className="text-xs text-muted-foreground font-mono">{item.id} {!item.isDefault && <span className="ml-1 text-primary font-sans">(custom)</span>}</p>
                  </div>
                  {isDirty && (
                    <span className="text-xs text-amber-600 font-medium bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">unsaved</span>
                  )}
                </div>

                {/* Edit fields */}
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Name *</label>
                    <Input
                      value={draft.name}
                      onChange={(e) => setField(item.id, "name", e.target.value)}
                      placeholder={item.defaultName || "Category name"}
                      className="h-9 rounded-xl text-xs border-primary/20 focus-visible:ring-primary/30"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Description</label>
                    <Input
                      value={draft.description}
                      onChange={(e) => setField(item.id, "description", e.target.value)}
                      placeholder={item.defaultDesc || "Short tagline"}
                      className="h-9 rounded-xl text-xs border-primary/20 focus-visible:ring-primary/30"
                    />
                  </div>
                  <div className="flex flex-col gap-1 sm:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground">Image URL</label>
                    <Input
                      value={draft.imageUrl}
                      onChange={(e) => setField(item.id, "imageUrl", e.target.value)}
                      placeholder={item.defaultImage || "https://... (category banner image)"}
                      className={`h-9 rounded-xl text-xs border-primary/20 focus-visible:ring-primary/30 ${draft.imageUrl && !isValidUrl(draft.imageUrl) ? "border-red-300 bg-red-50" : ""}`}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="px-4 pb-4 flex items-center justify-between">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleSave(item.id)}
                      disabled={!isDirty || upsert.isPending}
                      className={`rounded-full h-8 px-4 text-xs gap-1.5 transition-all ${saved[item.id] ? "bg-emerald-500 hover:bg-emerald-500 text-white" : "bg-primary hover:bg-primary/90 text-white"}`}
                    >
                      {saved[item.id] ? <Check className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                      {saved[item.id] ? "Saved" : "Save"}
                    </Button>
                    {isDirty && (
                      <Button size="sm" variant="ghost" onClick={() => setDrafts((p) => ({ ...p, [item.id]: savedD }))}
                        className="rounded-full h-8 px-3 text-xs text-muted-foreground">
                        <X className="w-3 h-3 mr-1" /> Discard
                      </Button>
                    )}
                  </div>
                  {!item.isDefault && item.db && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        remove.mutate({ categoryId: item.id }, {
                          onSuccess: () => {
                            setDrafts((p) => { const n = { ...p }; delete n[item.id]; return n; });
                            toast({ description: "Category deleted." });
                          },
                        });
                      }}
                      className="rounded-full h-8 w-8 p-0 text-muted-foreground hover:text-red-500 hover:bg-red-50"
                      title="Delete category"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main Admin ───────────────────────────────────────────────────────────────
export default function Admin() {
  const [authed, setAuthed] = useState(() => isAdminAuthed());

  useEffect(() => { setAdminAuthed(authed); }, [authed]);

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-[hsl(270,40%,97%)] via-[hsl(340,60%,97%)] to-[hsl(20,80%,97%)] py-10 px-4 border-b border-border">
        <div className="container mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-primary/70 mb-3 px-3 py-1 rounded-full bg-primary/8 border border-primary/15">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Panel
              </div>
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-1">Site Manager</h1>
              <p className="text-muted-foreground text-sm">Edit products, prices, affiliate links, and categories.</p>
            </div>
            <Button
              variant="outline"
              onClick={() => { setAuthed(false); setAdminAuthed(false); }}
              className="rounded-full border-border text-muted-foreground gap-2 h-10"
            >
              <Unlock className="w-3.5 h-3.5" /> Sign Out
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="products">
          <TabsList className="mb-6 rounded-full bg-muted/60 p-1">
            <TabsTrigger value="products" className="rounded-full text-sm px-5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
              Products
            </TabsTrigger>
            <TabsTrigger value="categories" className="rounded-full text-sm px-5 data-[state=active]:bg-white data-[state=active]:shadow-sm">
              Categories
            </TabsTrigger>
          </TabsList>
          <TabsContent value="products">
            <ProductsTab />
          </TabsContent>
          <TabsContent value="categories">
            <CategoriesTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
