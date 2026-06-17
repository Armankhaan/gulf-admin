import { Button, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Spinner, Card, CardBody, Input } from "@heroui/react";
import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteLeadAdmin, downloadLeadsCsv, listLeadsAdmin } from "../../api/leads";

export default function LeadsList() {
  const qc = useQueryClient();
  const [qText, setQText] = React.useState("");

  const q = useQuery({
    queryKey: ["leads-admin"],
    queryFn: listLeadsAdmin,
  });

  const mDelete = useMutation({
    mutationFn: deleteLeadAdmin,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads-admin"] });
    },
  });

  const rows = React.useMemo(() => {
    const list = Array.isArray(q.data) ? q.data : [];
    const t = qText.trim().toLowerCase();
    if (!t) return list;
    return list.filter((x) =>
      [x.name, x.email, x.phone, x.company, x.message]
        .filter(Boolean)
        .some((s) => String(s).toLowerCase().includes(t))
    );
  }, [q.data, qText]);

  async function exportCsv() {
    const blob = await downloadLeadsCsv();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }

  const columns = [
    { name: "LEAD INFO", uid: "info" },
    { name: "MESSAGE", uid: "message" },
    { name: "DATE", uid: "createdAt" },
    { name: "ACTIONS", uid: "actions" },
  ];

  const renderCell = React.useCallback((lead, columnKey) => {
    switch (columnKey) {
      case "info":
        return (
          <div className="flex flex-col">
            <p className="text-sm font-black text-foreground uppercase tracking-tight">{lead.name || "-"}</p>
            <p className="text-[11px] font-bold text-foreground/50 lowercase">{lead.email || "-"}</p>
            <p className="text-[10px] font-mono text-primary font-bold">{lead.phone || ""}</p>
          </div>
        );
      case "message":
        return (
          <div className="max-w-[400px]">
            <p className="text-xs text-foreground/70 leading-relaxed line-clamp-2">{lead.message || "-"}</p>
            {lead.company && <p className="text-[10px] text-primary font-black mt-2 uppercase tracking-widest">@{lead.company}</p>}
          </div>
        );
      case "createdAt":
        return (
          <p className="text-[10px] font-black text-foreground/40 uppercase tracking-tighter">
            {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : "-"}
          </p>
        );
      case "actions":
        return (
          <Button
            size="sm"
            variant="flat"
            color="danger"
            className="font-black text-[10px] uppercase tracking-widest h-8 border border-danger/10"
            onPress={() => {
              if (confirm("Delete this lead?")) mDelete.mutate(lead.id);
            }}
            isLoading={mDelete.isPending && mDelete.variables === lead.id}
          >
            Delete
          </Button>
        );
      default:
        return lead[columnKey];
    }
  }, [mDelete]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Business Leads</h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Platform Inquiries & CRM</p>
        </div>
        <Button
          variant="flat"
          onPress={exportCsv}
          className="bg-primary/10 border border-primary/20 text-primary font-black uppercase tracking-widest text-[10px] h-10 px-6"
          disabled={q.isLoading || q.isError}
        >
          Export CSV
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          isClearable
          className="w-full md:max-w-[400px]"
          placeholder="Search leads database..."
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
            aria-label="Leads list"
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
                    column.uid === "message" || column.uid === "createdAt"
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
              emptyContent={!q.isLoading && <p className="text-[10px] font-black text-foreground/30 py-16 uppercase tracking-widest text-center w-full">No leads found in database.</p>}
            >
              {(item) => (
                <TableRow key={item.id} className="hover:bg-primary/5 transition-colors cursor-default">
                  {(columnKey) => (
                    <TableCell
                      className={
                        columnKey === "message" || columnKey === "createdAt"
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
