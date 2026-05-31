import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Lock, Unlock, ExternalLink, Check, Trash2, Save, ShieldCheck, Loader2 } from "lucide-react";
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

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [authed, setAuthed] = useState(() => isAdminAuthed());
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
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
            next[l.productId] = l.url;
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

  const getLinkUrl = (productId: number) =>
    links.find((l) => l.productId === productId)?.url || "";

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
    const url = drafts[productId] || "";
    if (!isValidAmazonUrl(url)) {
      toast({ description: "Please enter a valid Amazon URL.", variant: "destructive" });
      return;
    }
    if (!url) {
      handleClear(productId);
      return;
    }
    upsert.mutate(
      { productId, data: { url } },
      {
        onSuccess: () => {
          setSaved((prev) => ({ ...prev, [productId]: true }));
          setTimeout(() => setSaved((prev) => ({ ...prev, [productId]: false })), 2000);
          toast({ description: "Affiliate link saved!" });
        },
        onError: () => toast({ description: "Failed to save link.", variant: "destructive" }),
      }
    );
  };

  const handleClear = (productId: number) => {
    remove.mutate(
      { productId },
      {
        onSuccess: () => {
          setDrafts((prev) => ({ ...prev, [productId]: "" }));
          toast({ description: "Link removed." });
        },
        onError: () => toast({ description: "Failed to remove link.", variant: "destructive" }),
      }
    );
  };

  const handleSaveAll = () => {
    let count = 0;
    PRODUCTS.forEach((p) => {
      const url = drafts[p.id] || "";
      if (!url || !isValidAmazonUrl(url)) return;
      upsert.mutate({ productId: p.id, data: { url } });
      count++;
    });
    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: getGetAffiliateLinksQueryKey() });
      toast({ description: `${count} affiliate links saved.` });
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
              data-testid="input-admin-password"
            />
            {passwordError && <p className="text-xs text-red-500">Incorrect password. Try again.</p>}
            <Button
              onClick={handleLogin}
              className="h-11 rounded-full bg-primary hover:bg-primary/90 text-white"
              data-testid="button-admin-login"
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
                Affiliate Link Manager
              </h1>
              <p className="text-muted-foreground text-sm">
                {isLoading ? "Loading..." : `${configuredCount} of ${PRODUCTS.length} products have affiliate links configured.`}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                onClick={handleSaveAll}
                disabled={upsert.isPending}
                className="rounded-full bg-primary hover:bg-primary/90 text-white gap-2 h-10"
                data-testid="button-save-all"
              >
                {upsert.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save All
              </Button>
              <Button
                variant="outline"
                onClick={() => { setAuthed(false); setAdminAuthed(false); }}
                className="rounded-full border-border text-muted-foreground gap-2 h-10"
                data-testid="button-logout"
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
            Paste your Amazon affiliate URLs below. Each product's "View on Amazon" button will use your tracked link. Links are now stored permanently in the database.
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {PRODUCTS.map((product, i) => {
              const currentLink = getLinkUrl(product.id);
              const draft = drafts[product.id] ?? currentLink;
              const isDirty = draft !== currentLink;
              const hasLink = !!currentLink;
              const isValid = isValidAmazonUrl(draft);

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.025 }}
                  className="bg-card border border-border rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                  data-testid={`row-product-${product.id}`}
                >
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="relative">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-12 h-12 rounded-xl object-cover bg-muted"
                      />
                      <span className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                        hasLink ? "bg-emerald-400" : "bg-muted-foreground/30"
                      }`} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-foreground truncate max-w-[180px]">{product.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{product.category} · ${product.price}</p>
                    </div>
                  </div>

                  <div className="flex-1 flex gap-2 w-full sm:w-auto">
                    <div className="flex-1 relative">
                      <Input
                        value={draft}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [product.id]: e.target.value }))}
                        onKeyDown={(e) => e.key === "Enter" && handleSave(product.id)}
                        placeholder="https://www.amazon.com/dp/... or amzn.to/..."
                        className={`h-10 rounded-full text-xs pr-8 border-primary/20 focus-visible:ring-primary/30 ${
                          draft && !isValid ? "border-red-300 bg-red-50" : ""
                        }`}
                        data-testid={`input-affiliate-${product.id}`}
                      />
                      {currentLink && !isDirty && (
                        <a
                          href={currentLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                          title="Test link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <Button
                      size="sm"
                      onClick={() => handleSave(product.id)}
                      disabled={!isDirty || upsert.isPending}
                      className={`rounded-full h-10 px-4 shrink-0 transition-all ${
                        saved[product.id]
                          ? "bg-emerald-500 hover:bg-emerald-500 text-white"
                          : "bg-primary hover:bg-primary/90 text-white"
                      }`}
                      data-testid={`button-save-${product.id}`}
                    >
                      {saved[product.id] ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    </Button>

                    {hasLink && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleClear(product.id)}
                        disabled={remove.isPending}
                        className="rounded-full h-10 w-10 p-0 text-muted-foreground hover:text-red-500 hover:bg-red-50 shrink-0"
                        data-testid={`button-clear-${product.id}`}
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
