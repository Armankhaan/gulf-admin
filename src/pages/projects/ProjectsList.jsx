import { Button, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Chip, Spinner, Card, CardBody } from "@heroui/react";
import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchProjectsPublic } from "../../api/projects";

export default function ProjectsList() {
  const q = useQuery({
    queryKey: ["projects-public"],
    queryFn: fetchProjectsPublic,
  });

  const columns = [
    { name: "IDENTIFIER", uid: "id" },
    { name: "PROJECT TITLE", uid: "title" },
    { name: "STAKEHOLDER", uid: "client" },
    { name: "STATUS", uid: "status" },
    { name: "LAST SYNC", uid: "updatedAt" },
    { name: "OPERATIONS", uid: "actions" },
  ];

  const renderCell = React.useCallback((project, columnKey) => {
    const cellValue = project[columnKey];

    switch (columnKey) {
      case "id":
        return <span className="text-[10px] font-mono text-foreground/50 font-bold uppercase">#{cellValue}</span>;
      case "title":
        return (
          <div className="flex flex-col">
            <p className="text-sm font-black text-foreground uppercase tracking-tight">{cellValue}</p>
          </div>
        );
      case "client":
        return <span className="text-xs font-bold text-foreground/70">{cellValue || "Standard Asset"}</span>;
      case "status":
        const isCompleted = String(cellValue).toLowerCase() === "completed";
        return (
          <Chip
            className="capitalize font-black text-[10px] tracking-widest h-6"
            color={isCompleted ? "success" : "warning"}
            size="sm"
            variant="flat"
          >
            {cellValue || "PENDING"}
          </Chip>
        );
      case "updatedAt":
        return (
          <span className="text-[10px] font-bold text-foreground/60 uppercase tracking-tighter">
            {project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : "Never"}
          </span>
        );
      case "actions":
        return (
          <div className="flex justify-end">
            <Button
              as={Link}
              to={`/projects/${project.id}`}
              size="sm"
              variant="flat"
              className="bg-primary/10 text-primary border border-primary/20 font-black text-[10px] uppercase tracking-widest h-8"
            >
              Configure
            </Button>
          </div>
        );
      default:
        return cellValue;
    }
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Project Inventory</h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Portfolio Management Core</p>
        </div>

        <Button
          as={Link}
          to="/projects/new"
          color="primary"
          size="sm"
          className="font-black uppercase tracking-widest text-[10px] px-6 shadow-lg shadow-primary/20 w-fit"
        >
          Initialize Project
        </Button>
      </div>

      <Card className="bg-content1 border-divider shadow-sm overflow-hidden">
        <CardBody className="p-0 overflow-x-auto">
          <Table
            aria-label="Portfolio table"
            removeWrapper
            selectionMode="none"
            classNames={{
              th: "bg-transparent text-foreground/50 font-black text-[10px] tracking-[0.2em] border-b border-divider h-12 uppercase px-6",
              td: "px-6 py-4 border-b border-divider/50",
            }}
          >
            <TableHeader columns={columns}>
              {(column) => (
                <TableColumn
                  key={column.uid}
                  align={column.uid === "actions" ? "end" : "start"}
                  className={
                    column.uid === "id" || column.uid === "client" || column.uid === "updatedAt"
                      ? "hidden sm:table-cell"
                      : ""
                  }
                >
                  {column.name}
                </TableColumn>
              )}
            </TableHeader>
            <TableBody
              items={Array.isArray(q.data) ? q.data : []}
              isLoading={q.isLoading}
              loadingContent={<Spinner size="sm" color="primary" />}
              emptyContent={<p className="text-[10px] font-black text-foreground/40 uppercase py-10 tracking-widest">No records found in current scope.</p>}
            >
              {(item) => (
                <TableRow key={item.id} className="hover:bg-primary/5 transition-colors cursor-default">
                  {(columnKey) => (
                    <TableCell
                      className={
                        columnKey === "id" || columnKey === "client" || columnKey === "updatedAt"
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
