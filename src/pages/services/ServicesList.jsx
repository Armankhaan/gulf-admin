import { Button, Card, CardBody, Spinner, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React from "react";
import { Link } from "react-router-dom";
import { deleteService, listServices } from "../../api/services";
import { useAuth } from "../../auth/AuthContext";

export default function ServicesList() {
  const qc = useQueryClient();
  const { user } = useAuth();

  const q = useQuery({
    queryKey: ["services"],
    queryFn: listServices,
  });

  const mDel = useMutation({
    mutationFn: deleteService,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["services"] }),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Capability Matrix</h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Division Management & Architecture</p>
        </div>

        <Button
          as={Link}
          to="/services/new"
          color="primary"
          size="sm"
          className="font-black uppercase tracking-widest text-[10px] px-6 shadow-lg shadow-primary/20 w-fit"
        >
          Initialize Division
        </Button>
      </div>

      <Card className="bg-content1 border-divider shadow-sm overflow-hidden">
        <CardBody className="p-0 overflow-x-auto">
          <Table
            aria-label="Capabilities table"
            removeWrapper
            classNames={{
              th: "bg-transparent text-foreground/50 font-black text-[10px] tracking-[0.2em] border-b border-divider h-12 uppercase px-6",
              td: "px-6 py-4 border-b border-divider/50",
            }}
          >
            <TableHeader>
              <TableColumn className="hidden sm:table-cell">IDENTIFIER</TableColumn>
              <TableColumn className="hidden md:table-cell">DOMAIN KEY</TableColumn>
              <TableColumn>DIVISION NAME</TableColumn>
              <TableColumn className="hidden lg:table-cell">ASSET ICON</TableColumn>
              <TableColumn className="hidden sm:table-cell">LAST SYNC</TableColumn>
              <TableColumn align="end">OPERATIONS</TableColumn>
            </TableHeader>
            <TableBody
              isLoading={q.isLoading}
              loadingContent={<Spinner size="sm" color="primary" />}
              emptyContent={<p className="text-[10px] font-bold text-slate-500 uppercase py-10">No service divisions identified.</p>}
            >
              {(q.data || []).map((s) => (
                <TableRow key={s.id} className="hover:bg-primary/5 transition-colors cursor-default">
                  <TableCell className="text-[10px] font-mono text-foreground/50 font-bold uppercase hidden sm:table-cell">#{s.id}</TableCell>
                  <TableCell className="font-mono text-[10px] text-primary font-bold hidden md:table-cell">{s.key}</TableCell>
                  <TableCell className="text-sm font-black text-foreground uppercase tracking-tight">{s.name}</TableCell>
                  <TableCell className="text-[10px] font-bold text-foreground/50 uppercase hidden lg:table-cell">{s.icon || "default_asset"}</TableCell>
                  <TableCell className="text-[10px] font-bold text-foreground/60 uppercase tracking-tighter hidden sm:table-cell">
                    {s.updatedAt ? new Date(s.updatedAt).toLocaleString() : "Sync Required"}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-3">
                      <Button
                        as={Link}
                        to={`/services/${s.id}`}
                        size="sm"
                        variant="flat"
                        className="bg-primary/10 text-primary border border-primary/20 font-black text-[10px] uppercase tracking-widest h-8"
                      >
                        Configure
                      </Button>
                      {user?.role === "SUPER_ADMIN" && (
                        <Button
                          size="sm"
                          color="danger"
                          variant="flat"
                          className="font-black text-[10px] uppercase tracking-widest h-8 border border-danger/20"
                          isLoading={mDel.isPending}
                          onPress={() => {
                            if (confirm("Decommission this division?")) mDel.mutate(s.id);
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
    </div>
  );
}
