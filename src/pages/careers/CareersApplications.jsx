import { Button, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Spinner, Card, CardBody, Input } from "@heroui/react";
import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteApplication, listApplications } from "../../api/careers";
import { getImageUrl } from "../../api/http";

export default function CareersApplications() {
  const qc = useQueryClient();
  const [qText, setQText] = React.useState("");

  const q = useQuery({
    queryKey: ["careers-applications"],
    queryFn: listApplications,
  });

  const mDelete = useMutation({
    mutationFn: deleteApplication,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["careers-applications"] });
    },
  });

  const rows = React.useMemo(() => {
    const list = Array.isArray(q.data) ? q.data : [];
    const t = qText.trim().toLowerCase();
    if (!t) return list;
    return list.filter((x) =>
      [x.name, x.email, x.phone, x.jobTitle, x.jobId].filter(Boolean).some((s) => String(s).toLowerCase().includes(t))
    );
  }, [q.data, qText]);

  const columns = [
    { name: "APPLICANT", uid: "name" },
    { name: "JOB POSITION", uid: "jobTitle" },
    { name: "APPLIED ON", uid: "createdAt" },
    { name: "ACTIONS", uid: "actions" },
  ];

  const renderCell = React.useCallback((app, columnKey) => {
    const cvUrl = app.cvUrl || app.cvURL || app.cvPath || app.fileUrl || app.fileURL || app.cv || null;

    switch (columnKey) {
      case "name":
        return (
          <div className="flex flex-col">
            <p className="text-sm font-black text-foreground uppercase tracking-tight">{app.name || "-"}</p>
            <p className="text-[11px] font-bold text-foreground/50 lowercase">{app.email || "-"}</p>
            <p className="text-[10px] text-primary italic font-bold">{app.phone || ""}</p>
          </div>
        );
      case "jobTitle":
        return (
          <div className="flex flex-col">
            <p className="text-sm font-black text-foreground/80 uppercase tracking-tight">{app.jobTitle || "General Application"}</p>
            {app.jobId && <p className="text-[10px] font-mono font-bold text-primary">REF: #{app.jobId}</p>}
          </div>
        );
      case "createdAt":
        return (
          <p className="text-[10px] font-black text-foreground/40 uppercase tracking-tighter">
            {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "-"}
          </p>
        );
      case "actions":
        return (
          <div className="flex items-center gap-3">
            {cvUrl ? (
              <Button
                as="a"
                href={getImageUrl(cvUrl)}
                target="_blank"
                size="sm"
                variant="flat"
                className="bg-primary/10 text-primary border border-primary/20 font-black text-[10px] uppercase tracking-widest h-8 px-4"
              >
                Get CV
              </Button>
            ) : (
              <Button size="sm" variant="flat" disabled className="opacity-30 text-[10px] font-black uppercase tracking-widest border border-divider h-8 px-4">No File</Button>
            )}
            <Button
              size="sm"
              variant="flat"
              color="danger"
              className="font-black text-[10px] uppercase tracking-widest h-8 px-4 border border-danger/10"
              onPress={() => {
                if (confirm("Delete this application?")) mDelete.mutate(app.id);
              }}
              isLoading={mDelete.isPending && mDelete.variables === app.id}
            >
              Erase
            </Button>
          </div>
        );
      default:
        return app[columnKey];
    }
  }, [mDelete]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Talent Pool</h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Review and manage job applications.</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          isClearable
          className="w-full md:max-w-[400px]"
          placeholder="SEARCH TALENT DATABASE..."
          value={qText}
          onValueChange={setQText}
          variant="flat"
          classNames={{
            inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-11",
            input: "text-foreground font-bold placeholder:text-foreground/30",
          }}
        />
        <Button
          variant="flat"
          onPress={() => q.refetch()}
          className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-11 px-6 border border-divider"
        >
          Refresh Node
        </Button>
      </div>

      <Card className="bg-content1 border-divider shadow-sm overflow-hidden">
        <CardBody className="p-0 overflow-x-auto">
          <Table
            aria-label="Applications list"
            removeWrapper
            classNames={{
              th: "bg-transparent text-foreground/50 border-b border-divider uppercase text-[10px] font-black tracking-[0.2em] h-12 px-6",
              td: "px-6 py-4 border-b border-divider/50",
            }}
          >
            <TableHeader columns={columns}>
              {(column) => (
                <TableColumn
                  key={column.uid}
                  align={column.uid === "actions" ? "end" : "start"}
                  className={
                    column.uid === "jobTitle" || column.uid === "createdAt"
                      ? "hidden sm:table-cell"
                      : ""
                  }
                >
                  {column.name}
                </TableColumn>
              )}
            </TableHeader>
            <TableBody
              items={rows}
              isLoading={q.isLoading}
              loadingContent={<Spinner size="sm" color="primary" />}
              emptyContent={<p className="text-[10px] font-black uppercase text-foreground/30 py-16">No applications identified in the talent pool.</p>}
            >
              {(item) => (
                <TableRow key={item.id} className="hover:bg-primary/5 transition-colors cursor-default">
                  {(columnKey) => (
                    <TableCell
                      className={
                        columnKey === "jobTitle" || columnKey === "createdAt"
                          ? "hidden sm:table-cell"
                          : ""
                      }
                    >
                      {renderCell(item, columnKey)}
                    </TableCell>
                  )}
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}
