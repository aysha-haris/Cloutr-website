import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Lock, Unlock, ExternalLink, Check, Trash2, Save, ShieldCheck, Loader2, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PRODUCTS } from "@/lib/data";
import {
  useGetAffiliateLinks,
  getGetAffiliateLinksQueryKey,
  useUpsertAffiliateLink,
  useDeleteAffiliateLink,
} from "@workspace/api-client-react";
import { isAdminAuthed, setAdminAuthed } from "@/lib/affiliateStore";
import { useToast } from "@/hooks/use-toast";

const ADMIN_PASSWORD = "cloutr2024";

function isValidAmazonUrl(url: string): boolean {
  if (!url) return true;
  try {
    const u = new URL(url);
    return u.hostname.includes("amazon.") || u.hostname.includes("amzn.");
  } catch {
    return false;
  }
}

interface Draft {
  url: string;
  price: string;
}

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [authed, setAuthed] = useState(() => isAdminAuthed());
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [saved, setSaved] = useState<Record<number, boolean>>({});

  const { data: links = [], isLoading } = useGetAffiliateLinks({
    query: {
      queryKey: getGetAffiliateLinksQueryKey(),
      enabled: authed,
    },
  });

  useEffect(() => {
    if (links.length > 0) {
      setDrafts((prev) => {
        const next = { ...prev };
        links.forEach((l) => {
          if (!(l.productId in next)) {
            next[l.productId] = {
              url: l.url,
              price: l.price != null ? String(l.price) : "",
            };
          }
        });
        return next;
      });
    }
  }, [links]);

  useEffect(() => { setAdminAuthed(authed); }, [authed]);

  const upsert = useUpsertAffiliateLink({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAffiliateLinksQueryKey() });
      },
    },
  });

  const remove = useDeleteAffiliateLink({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAffiliateLinksQueryKey() });
      },
    },
  });

  const getLink = (productId: number) => links.find((l) => l.productId === productId);

  const getDraft = (productId: number): Draft =>
    drafts[productId] ?? { url: getLink(productId)?.url ?? "", price: getLink(productId)?.price != null ? String(getLink(productId)!.price) : "" };

  const setDraftField = (productId: number, field: keyof Draft, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [productId]: { ...getDraft(productId), ...prev[productId], [field]: value },
    }));
  };

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setAuthed(true);
      setPasswordError(false);
      setPassword("");
    } else {
      setPasswordError(true);
      setTimeout(() => setPasswordError(false), 1500);
    }
  };

  const handleSave = async (productId: number) => {
    const draft = getDraft(productId);
    const url = draft.url.trim();
    const priceRaw = draft.price.trim();
    const price = priceRaw ? parseFloat(priceRaw) : null;

    if (url && !isValidAmazonUrl(url)) {
      toast({ description: "Please enter a valid Amazon URL.", variant: "destructive" });
      return;
    }
    if (priceRaw && (isNaN(price!) || price! <= 0)) {
      toast({ description: "Please enter a valid price (e.g. 29.99).", variant: "destructive" });
      return;
    }

    if (!url && price == null) {
      handleClear(productId);
      return;
    }

    upsert.mutate(
      { productId, data: { url: url || "", price } },
      {
        onSuccess: () => {
          setSaved((prev) => ({ ...prev, [productId]: true }));
          setTimeout(() => setSaved((prev) => ({ ...prev, [productId]: false })), 2000);
          toast({ description: "Saved!" });
        },
        onError: () => toast({ description: "Failed to save.", variant: "destructive" }),
      }
    );
  };

  const handleClear = (productId: number) => {
    remove.mutate(
      { productId },
      {
        onSuccess: () => {
          setDrafts((prev) => ({ ...prev, [productId]: { url: "", price: "" } }));
          toast({ description: "Overrides removed." });
        },
        onError: () => toast({ description: "Failed to remove.", variant: "destructive" }),
      }
    );
  };

  const handleSaveAll = () => {
    let count = 0;
    PRODUCTS.forEach((p) => {
      const draft = getDraft(p.id);
      const url = draft.url.trim();
      const priceRaw = draft.price.trim();
      const price = priceRaw ? parseFloat(priceRaw) : null;
      if (!url && price == null) return;
      if (url && !isValidAmazonUrl(url)) return;
      upsert.mutate({ productId: p.id, data: { url: url || "", price } });
      count++;
    });
    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: getGetAffiliateLinksQueryKey() });
      toast({ description: `${count} product${count !== 1 ? "s" : ""} saved.` });
    }, 300);
  };

  const configuredCount = links.length;

  if (!authed) {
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
          <p className="text-sm text-muted-foreground mb-6">Enter your password to manage affiliate links.</p>
          <div className="flex flex-col gap-3">
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              className={`h-11 rounded-full text-center border-primary/20 focus-visible:ring-primary/30 transition-all ${
                passwordError ? "border-red-400 bg-red-50 animate-pulse" : ""
              }`}
            />
            {passwordError && <p className="text-xs text-red-500">Incorrect password. Try again.</p>}
            <Button
              onClick={handleLogin}
              className="h-11 rounded-full bg-primary hover:bg-primary/90 text-white"
            >
              Sign In
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-[hsl(270,40%,97%)] via-[hsl(340,60%,97%)] to-[hsl(20,80%,97%)] py-12 px-4 border-b border-border">
        <div className="container mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-primary/70 mb-3 px-3 py-1 rounded-full bg-primary/8 border border-primary/15">
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin Panel
              </div>
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-1">
                Product Manager
              </h1>
              <p className="text-muted-foreground text-sm">
                {isLoading ? "Loading..." : `${configuredCount} of ${PRODUCTS.length} products configured.`}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                onClick={handleSaveAll}
                disabled={upsert.isPending}
                className="rounded-full bg-primary hover:bg-primary/90 text-white gap-2 h-10"
              >
                {upsert.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save All
              </Button>
              <Button
                variant="outline"
                onClick={() => { setAuthed(false); setAdminAuthed(false); }}
                className="rounded-full border-border text-muted-foreground gap-2 h-10"
              >
                <Unlock className="w-3.5 h-3.5" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3 mb-6 text-sm text-amber-800 flex items-start gap-3">
          <span className="mt-0.5 shrink-0">💡</span>
          <span>
            Set the <strong>price</strong> shown on site and your <strong>Amazon affiliate URL</strong> for each product. Leave either blank to keep the default. Changes are saved to the database instantly.
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {PRODUCTS.map((product, i) => {
              const link = getLink(product.id);
              const draft = getDraft(product.id);
              const savedUrl = link?.url ?? "";
              const savedPrice = link?.price != null ? String(link.price) : "";
              const isDirty = draft.url !== savedUrl || draft.price !== savedPrice;
              const hasOverride = !!link;
              const isValidUrl = isValidAmazonUrl(draft.url);
              const displayPrice = link?.price != null ? link.price : product.price;

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.025 }}
                  className="bg-card border border-border rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                >
                  {/* Product info */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="relative">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-12 h-12 rounded-xl object-cover bg-muted"
                      />
                      <span className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                        hasOverride ? "bg-emerald-400" : "bg-muted-foreground/30"
                      }`} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-foreground truncate max-w-[160px]">{product.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {product.category} ·{" "}
                        <span className={link?.price != null ? "text-primary font-semibold" : ""}>
                          ${displayPrice.toFixed(2)}
                        </span>
                        {link?.price != null && (
                          <span className="ml-1 text-muted-foreground/60 line-through">${product.price.toFixed(2)}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Inputs */}
                  <div className="flex-1 flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    {/* Price override */}
                    <div className="relative w-full sm:w-28 shrink-0">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.price}
                        onChange={(e) => setDraftField(product.id, "price", e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSave(product.id)}
                        placeholder={product.price.toFixed(2)}
                        className="h-10 rounded-full text-xs pl-8 border-primary/20 focus-visible:ring-primary/30"
                      />
                    </div>

                    {/* Affiliate URL */}
                    <div className="flex-1 relative">
                      <Input
                        value={draft.url}
                        onChange={(e) => setDraftField(product.id, "url", e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSave(product.id)}
                        placeholder="https://www.amazon.com/dp/..."
                        className={`h-10 rounded-full text-xs pr-8 border-primary/20 focus-visible:ring-primary/30 ${
                          draft.url && !isValidUrl ? "border-red-300 bg-red-50" : ""
                        }`}
                      />
                      {savedUrl && draft.url === savedUrl && (
                        <a
                          href={savedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                          title="Test link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    {/* Save */}
                    <Button
                      size="sm"
                      onClick={() => handleSave(product.id)}
                      disabled={!isDirty || upsert.isPending}
                      className={`rounded-full h-10 px-4 shrink-0 transition-all ${
                        saved[product.id]
                          ? "bg-emerald-500 hover:bg-emerald-500 text-white"
                          : "bg-primary hover:bg-primary/90 text-white"
                      }`}
                    >
                      {saved[product.id] ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    </Button>

                    {/* Clear */}
                    {hasOverride && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleClear(product.id)}
                        disabled={remove.isPending}
                        className="rounded-full h-10 w-10 p-0 text-muted-foreground hover:text-red-500 hover:bg-red-50 shrink-0"
                        title="Remove overrides"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
