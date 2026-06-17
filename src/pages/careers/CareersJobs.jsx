import { Button, Card, CardBody, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Select, SelectItem, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, Spinner, Chip } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";
import { createJob, deleteJob, listJobsPublic, updateJob } from "../../api/careers";
import { useAuth } from "../../auth/AuthContext";
import RichTextEditor from "../blog/components/RichTextEditor";

function emptyForm() {
  return { title: "", location: "", department: "", descriptionHtml: "", status: "ACTIVE" };
}

const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

export default function CareersJobs() {
  const qc = useQueryClient();
  const { user } = useAuth();

  const q = useQuery({
    queryKey: ["careers-jobs"],
    queryFn: listJobsPublic,
  });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());

  const rows = useMemo(() => (Array.isArray(q.data) ? q.data : []), [q.data]);

  const mCreate = useMutation({
    mutationFn: () => createJob(form),
    onSuccess: async () => {
      setOpen(false);
      setEditing(null);
      setForm(emptyForm());
      await qc.invalidateQueries({ queryKey: ["careers-jobs"] });
    },
  });

  const mUpdate = useMutation({
    mutationFn: () => updateJob(editing.id, form),
    onSuccess: async () => {
      setOpen(false);
      setEditing(null);
      setForm(emptyForm());
      await qc.invalidateQueries({ queryKey: ["careers-jobs"] });
    },
  });

  const mDelete = useMutation({
    mutationFn: (id) => deleteJob(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["careers-jobs"] });
    },
  });

  function openNew() {
    setEditing(null);
    setForm(emptyForm());
    setOpen(true);
  }

  function openEdit(job) {
    setEditing(job);
    setForm({
      title: job.title || "",
      location: job.location || "",
      department: job.department || "",
      descriptionHtml: job.descriptionHtml || job.description || "",
      status: job.status || "ACTIVE",
    });
    setOpen(true);
  }

  const canEdit = user?.role === "SUPER_ADMIN" || user?.role === "EDITOR";

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Talent Acquisition</h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Manage corporate job postings and opportunities.</p>
        </div>

        {canEdit && (
          <Button
            color="primary"
            className="font-black uppercase tracking-widest text-[10px] h-10 px-6 shadow-lg shadow-primary/20"
            onPress={openNew}
          >
            Create Posting
          </Button>
        )}
      </div>

      <Card className="bg-content1 border-divider shadow-sm overflow-hidden">
        <CardBody className="p-0 overflow-x-auto">
          <Table
            aria-label="Job postings table"
            removeWrapper
            classNames={{
              th: "bg-transparent text-foreground/50 border-b border-divider uppercase text-[10px] font-black tracking-[0.2em] h-12 px-6",
              td: "px-6 py-4 border-b border-divider/50",
            }}
          >
            <TableHeader>
              <TableColumn className="hidden lg:table-cell">ENTITY ID</TableColumn>
              <TableColumn>POSITION</TableColumn>
              <TableColumn className="hidden sm:table-cell">LOCATION</TableColumn>
              <TableColumn className="hidden md:table-cell">DEPARTMENT</TableColumn>
              <TableColumn>LIFECYCLE</TableColumn>
              <TableColumn className="text-right">OPERATIONS</TableColumn>
            </TableHeader>
            <TableBody
              items={rows}
              isLoading={q.isLoading}
              loadingContent={<Spinner size="sm" color="primary" />}
              emptyContent={<p className="text-[10px] font-black uppercase text-foreground/30 py-16">No active job postings identified.</p>}
            >
              {rows.map((j) => (
                <TableRow key={j.id} className="hover:bg-primary/5 transition-colors cursor-default">
                  <TableCell className="font-mono text-[10px] text-foreground/40 hidden lg:table-cell">#{j.id}</TableCell>
                  <TableCell className="font-black text-foreground uppercase tracking-tight text-sm">{j.title}</TableCell>
                  <TableCell className="text-[10px] font-bold text-foreground/50 uppercase tracking-widest hidden sm:table-cell">{j.location || "REMOTE"}</TableCell>
                  <TableCell className="text-[10px] font-mono font-bold text-primary uppercase hidden md:table-cell">{j.department || "N/A"}</TableCell>
                  <TableCell>
                    <Chip
                      size="sm"
                      variant="flat"
                      color={j.status === "ACTIVE" ? "success" : "danger"}
                      className="capitalize font-black text-[10px] tracking-widest h-6"
                    >
                      {j.status || "ACTIVE"}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-3">
                      {canEdit && (
                        <Button
                          size="sm"
                          variant="flat"
                          className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-8 px-4 border border-divider"
                          onPress={() => openEdit(j)}
                        >
                          Modify
                        </Button>
                      )}
                      {user?.role === "SUPER_ADMIN" && (
                        <Button
                          size="sm"
                          color="danger"
                          variant="flat"
                          className="font-black text-[10px] uppercase tracking-widest h-8 px-4 border border-danger/10"
                          isLoading={mDelete.isPending}
                          onPress={() => {
                            if (confirm("Permanently archive this posting?")) mDelete.mutate(j.id);
                          }}
                        >
                          Erase
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>

      <Modal
        isOpen={open}
        onOpenChange={setOpen}
        size="4xl"
        backdrop="blur"
        className="bg-content1 border border-divider"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1 text-foreground font-black uppercase tracking-tight">
                {editing ? `Modify Posting #${editing.id}` : "Initialize New Posting"}
              </ModalHeader>
              <ModalBody className="py-8 gap-8">
                <div className="grid gap-6 md:grid-cols-2">
                  <Input
                    label="Position Title"
                    variant="flat"
                    placeholder="e.g. Senior Structural Engineer"
                    value={form.title}
                    onValueChange={(val) => setForm(p => ({ ...p, title: val }))}
                    classNames={{
                      inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                      input: "font-bold text-foreground",
                      label: "font-black uppercase text-[10px] tracking-wide"
                    }}
                  />
                  <Input
                    label="Job Location"
                    variant="flat"
                    placeholder="e.g. Riyadh, KSA"
                    value={form.location}
                    onValueChange={(val) => setForm(p => ({ ...p, location: val }))}
                    classNames={{
                      inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                      input: "font-bold text-foreground",
                      label: "font-black uppercase text-[10px] tracking-wide"
                    }}
                  />
                  <Input
                    label="Department"
                    variant="flat"
                    placeholder="e.g. MEP Systems"
                    value={form.department}
                    onValueChange={(val) => setForm(p => ({ ...p, department: val }))}
                    classNames={{
                      inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                      input: "font-bold text-foreground",
                      label: "font-black uppercase text-[10px] tracking-wide"
                    }}
                  />
                  <Select
                    label="Hiring Status"
                    variant="flat"
                    selectedKeys={[form.status]}
                    onSelectionChange={(keys) => setForm(p => ({ ...p, status: Array.from(keys)[0] }))}
                    classNames={{
                      trigger: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                      label: "font-black uppercase text-[10px] tracking-wide"
                    }}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </Select>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] uppercase font-black tracking-widest text-foreground/40">
                    Comprehensive Description
                  </label>
                  <RichTextEditor
                    value={form.descriptionHtml}
                    onChange={(html) => setForm(p => ({ ...p, descriptionHtml: html }))}
                  />
                </div>
              </ModalBody>
              <ModalFooter className="border-t border-divider py-4">
                <Button variant="flat" onPress={onClose} className="font-black text-[10px] uppercase tracking-widest h-11 px-8 border border-divider">
                  Cancel
                </Button>
                <Button
                  color="primary"
                  className="font-black uppercase tracking-widest text-[10px] h-11 px-8 shadow-lg shadow-primary/20"
                  isLoading={editing ? mUpdate.isPending : mCreate.isPending}
                  onPress={() => (editing ? mUpdate.mutate() : mCreate.mutate())}
                  disabled={!form.title}
                >
                  {editing ? "Commit Changes" : "Publish Posting"}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
