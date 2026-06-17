import { Button, Card, CardBody, Input, Select, SelectItem, Spinner } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  addProjectMedia,
  createProjectAdmin,
  deleteProject,
  deleteProjectImage,
  fetchProjectAdmin,
  reorderProjectMedia,
  setFeaturedProjectMedia,
  updateProjectAdmin,
} from "../../api/projects";
import { useAuth } from "../../auth/AuthContext";
import MediaManager from "./components/MediaManager";

const STATUS_OPTIONS = [
  { label: "Ongoing", value: "ONGOING" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Hold", value: "HOLD" },
];

export default function ProjectEdit({ mode }) {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { id } = useParams();
  const { user } = useAuth();

  const isEdit = mode === "edit";
  const projectId = isEdit ? Number(id) : null;

  const q = useQuery({
    queryKey: ["project-admin", projectId],
    enabled: isEdit && !!projectId,
    queryFn: () => fetchProjectAdmin(projectId),
  });

  const [form, setForm] = useState({
    title: "",
    client: "",
    valueSar: "",
    status: "ONGOING",
    categoriesText: "",
  });

  useEffect(() => {
    if (q.data) {
      setForm({
        title: q.data.title || "",
        client: q.data.client || "",
        valueSar: q.data.valueSar != null ? String(q.data.valueSar) : "",
        status: q.data.status || "ONGOING",
        categoriesText: Array.isArray(q.data.categories) ? q.data.categories.join(", ") : "",
      });
    }
  }, [q.data]);

  const categories = useMemo(() => {
    return (form.categoriesText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [form.categoriesText]);

  const mCreate = useMutation({
    mutationFn: async () =>
      createProjectAdmin({
        title: form.title,
        client: form.client,
        valueSar: form.valueSar ? Number(form.valueSar) : null,
        status: form.status,
        categories,
      }),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: ["projects-admin"] });
      nav(`/projects/${created.id}`, { replace: true });
    },
  });

  const mUpdate = useMutation({
    mutationFn: async () =>
      updateProjectAdmin(projectId, {
        title: form.title,
        client: form.client || null,
        valueSar: form.valueSar ? Number(form.valueSar) : null,
        status: form.status,
        categories,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["project-admin", projectId] });
      await qc.invalidateQueries({ queryKey: ["projects-admin"] });
    },
  });

  const mDelete = useMutation({
    mutationFn: () => deleteProject(projectId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects-public"] });
      nav("/projects", { replace: true });
    },
  });

  function onChange(name, value) {
    setForm((p) => ({ ...p, [name]: value }));
  }

  const project = q.data || null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">
            {isEdit ? `Edit Project: ${form.title}` : "Create New Project"}
          </h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Configure project identity and media gallery.</p>
        </div>

        <div className="flex gap-3">
          <Button
            as={Link}
            to="/projects"
            variant="flat"
            className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-10 px-6 border border-divider"
          >
            Back to List
          </Button>

          {isEdit && user?.role === "SUPER_ADMIN" && (
            <Button
              color="danger"
              variant="flat"
              onPress={() => {
                if (confirm("Delete this project?")) mDelete.mutate();
              }}
              isLoading={mDelete.isPending}
              className="font-black text-[10px] uppercase tracking-widest h-10 px-6 border border-danger/10"
            >
              Delete Project
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3 bg-content1 border-divider shadow-sm">
          <CardBody className="p-8 space-y-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4">Project Details</h3>

            <div className="space-y-6">
              <Input
                label="Project Title"
                placeholder="Enter project name"
                variant="flat"
                value={form.title}
                onValueChange={(val) => onChange("title", val)}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Client Name"
                  placeholder="Who is state/client?"
                  variant="flat"
                  value={form.client}
                  onValueChange={(val) => onChange("client", val)}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
                <Input
                  label="Value (SAR)"
                  placeholder="e.g. 10.5M"
                  variant="flat"
                  value={form.valueSar}
                  onValueChange={(val) => onChange("valueSar", val)}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select
                  label="Project Status"
                  variant="flat"
                  selectedKeys={[form.status]}
                  onSelectionChange={(keys) => onChange("status", Array.from(keys)[0])}
                  classNames={{
                    trigger: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </Select>
                <Input
                  label="Categories"
                  placeholder="Engineering, Design, etc."
                  variant="flat"
                  description="Use commas to separate multiple tags."
                  value={form.categoriesText}
                  onValueChange={(val) => onChange("categoriesText", val)}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <Button
                color="primary"
                onPress={() => (isEdit ? mUpdate.mutate() : mCreate.mutate())}
                isLoading={mUpdate.isPending || mCreate.isPending}
                disabled={!form.title}
                className="font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 px-10 h-11"
              >
                {isEdit ? "Save Changes" : "Create Project"}
              </Button>

              {isEdit && (
                <Button
                  variant="flat"
                  onPress={() => q.refetch()}
                  className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-11 px-6 border border-divider"
                >
                  Refresh Data
                </Button>
              )}
            </div>

            {isEdit && q.isError && (
              <p className="text-[10px] text-red-600 font-black uppercase tracking-widest bg-red-50 p-4 rounded-xl border border-red-200">
                Synchronization failed. Please check your network or API settings.
              </p>
            )}
          </CardBody>
        </Card>

        <Card className="lg:col-span-2 bg-content1 border-divider shadow-sm">
          <CardBody className="p-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4 mb-6">Media Stream</h3>

            {!isEdit ? (
              <div className="flex flex-col items-center justify-center h-full py-16 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-content2 flex items-center justify-center text-3xl opacity-50 grayscale">
                  🖼️
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground/40 max-w-[200px]">
                  First create the project identity to unlock the media engine.
                </p>
              </div>
            ) : (
              <MediaManager
                project={project}
                onAddMedia={async (files) => {
                  await addProjectMedia(projectId, files);
                  await qc.invalidateQueries({ queryKey: ["project-admin", projectId] });
                }}
                onReorder={async (orderedImageIds) => {
                  await reorderProjectMedia(projectId, orderedImageIds);
                  await qc.invalidateQueries({ queryKey: ["project-admin", projectId] });
                }}
                onSetFeatured={async (img) => {
                  await setFeaturedProjectMedia(projectId, img.id ?? img.imageUrl);
                  await qc.invalidateQueries({ queryKey: ["project-admin", projectId] });
                }}
                onDeleteImage={async (img) => {
                  if (!confirm("Permanently delete this asset?")) return;
                  await deleteProjectImage(projectId, img.id);
                  await qc.invalidateQueries({ queryKey: ["project-admin", projectId] });
                }}
              />
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
