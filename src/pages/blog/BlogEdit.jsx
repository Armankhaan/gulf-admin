import { Button, Card, CardBody, Input, Textarea, Spinner, Checkbox } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createBlogAdmin, getBlogBySlug, updateBlogAdmin } from "../../api/blog";
import RichTextEditor from "./components/RichTextEditor";

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function BlogEdit({ mode }) {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { slug } = useParams();

  const isEdit = mode === "edit";
  const postSlug = isEdit ? slug : null;

  const q = useQuery({
    queryKey: ["blog-public-one", postSlug],
    enabled: isEdit && !!postSlug,
    queryFn: () => getBlogBySlug(postSlug),
  });

  const [form, setForm] = useState({
    title: "",
    slug: "",
    metaTitle: "",
    metaDesc: "",
    published: false,
    contentHtml: "",
  });

  useEffect(() => {
    if (q.data) {
      setForm({
        title: q.data.title || "",
        slug: q.data.slug || "",
        metaTitle: q.data.metaTitle || "",
        metaDesc: q.data.metaDesc || "",
        published: !!q.data.published,
        contentHtml: q.data.contentHtml || "",
      });
    }
  }, [q.data]);

  function set(name, value) {
    setForm((p) => ({ ...p, [name]: value }));
  }

  const autoSlug = useMemo(() => slugify(form.title), [form.title]);

  const mCreate = useMutation({
    mutationFn: () =>
      createBlogAdmin({
        title: form.title,
        slug: form.slug || autoSlug,
        metaTitle: form.metaTitle || null,
        metaDesc: form.metaDesc || null,
        published: !!form.published,
        contentHtml: form.contentHtml || "",
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["blog-public"] });
      nav("/blog", { replace: true });
    },
  });

  const mUpdate = useMutation({
    mutationFn: () => {
      const id = q.data?.id;
      return updateBlogAdmin(id, {
        title: form.title,
        slug: form.slug || autoSlug,
        metaTitle: form.metaTitle || null,
        metaDesc: form.metaDesc || null,
        published: !!form.published,
        contentHtml: form.contentHtml || "",
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["blog-public"] });
      await qc.invalidateQueries({ queryKey: ["blog-public-one", postSlug] });
    },
  });

  const canUpdate = isEdit && !!q.data?.id;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">
            {isEdit ? `Edit Article: ${form.title}` : "Draft New Article"}
          </h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Compose content and optimize for search engines.</p>
        </div>

        <Button
          as={Link}
          to="/blog"
          variant="flat"
          className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-10 px-6 border border-divider"
        >
          Back to Articles
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2 bg-content1 border-divider shadow-sm">
          <CardBody className="p-8 space-y-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4">Metadata & SEO</h3>

            <div className="space-y-6">
              <Input
                label="Article Title"
                placeholder="Post title"
                variant="flat"
                value={form.title}
                onValueChange={(val) => set("title", val)}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />

              <div className="grid grid-cols-1 gap-6">
                <Input
                  label="URL Slug"
                  placeholder={autoSlug}
                  variant="flat"
                  className="font-mono"
                  value={form.slug}
                  onValueChange={(val) => set("slug", val)}
                  description="Auto-generated if left empty"
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-mono font-bold text-primary text-xs",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
                <div className="flex items-center">
                  <Checkbox
                    isSelected={form.published}
                    onValueChange={(val) => set("published", val)}
                    color="success"
                    classNames={{
                      label: "font-black uppercase text-[10px] tracking-widest text-foreground/60 ml-2"
                    }}
                  >
                    Publicly Visible
                  </Checkbox>
                </div>
              </div>

              <Input
                label="Meta Title"
                placeholder="SEO page title"
                variant="flat"
                value={form.metaTitle}
                onValueChange={(val) => set("metaTitle", val)}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />

              <Textarea
                label="Meta Description"
                placeholder="Brief summary for search results..."
                variant="flat"
                minRows={3}
                value={form.metaDesc}
                onValueChange={(val) => set("metaDesc", val)}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />
            </div>

            <div className="flex gap-4 pt-6">
              <Button
                color="primary"
                onPress={() => (isEdit ? mUpdate.mutate() : mCreate.mutate())}
                isLoading={mUpdate.isPending || mCreate.isPending}
                disabled={!form.title}
                className="font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 px-10 h-11"
              >
                {isEdit ? "Update Article" : "Create draft"}
              </Button>

              {isEdit && (
                <Button
                  variant="flat"
                  onPress={() => q.refetch()}
                  className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-11 px-6 border border-divider"
                >
                  Refresh State
                </Button>
              )}
            </div>

            {isEdit && q.isError && (
              <p className="text-[10px] text-red-600 font-black uppercase tracking-widest bg-red-50 p-4 rounded-xl border border-red-200">
                Failed to sync with source.
              </p>
            )}
          </CardBody>
        </Card>

        <Card className="lg:col-span-3 bg-content1 border-divider shadow-sm">
          <CardBody className="p-8 space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4">Body Content</h3>

            <RichTextEditor
              value={form.contentHtml}
              onChange={(html) => set("contentHtml", html)}
            />

            <div className="p-5 bg-content2/30 rounded-2xl border border-divider">
              <p className="text-[10px] text-foreground/40 uppercase tracking-[0.2em] font-black">Storage Protocol</p>
              <p className="text-[10px] text-foreground/50 mt-2 font-bold leading-relaxed">Stored as high-fidelity HTML markup. Sanitization is automated during rendering layer.</p>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
