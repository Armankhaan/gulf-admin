import { Button, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Chip, Spinner, Card, CardBody, Input } from "@heroui/react";
import React from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteBlogAdmin, listBlogPublic, updateBlogAdmin } from "../../api/blog";
import { useAuth } from "../../auth/AuthContext";

export default function BlogList() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [qText, setQText] = React.useState("");

  const q = useQuery({
    queryKey: ["blog-public"],
    queryFn: listBlogPublic,
  });

  const mDel = useMutation({
    mutationFn: deleteBlogAdmin,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blog-public"] }),
  });

  const mToggle = useMutation({
    mutationFn: ({ id, published }) => updateBlogAdmin(id, { published }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blog-public"] }),
  });

  const rows = React.useMemo(() => {
    const list = Array.isArray(q.data) ? q.data : [];
    const t = qText.trim().toLowerCase();
    if (!t) return list;

    return list.filter((x) =>
      [x.title, x.slug, x.metaTitle, x.metaDesc]
        .filter(Boolean)
        .some((s) => String(s).toLowerCase().includes(t))
    );
  }, [q.data, qText]);

  const columns = [
    { name: "ARTICLE ENTITY", uid: "title" },
    { name: "RESOURCE SLUG", uid: "slug" },
    { name: "LIFECYCLE", uid: "status" },
    { name: "LAST MODIFIED", uid: "updatedAt" },
    { name: "OPERATIONS", uid: "actions" },
  ];

  const renderCell = React.useCallback((post, columnKey) => {
    switch (columnKey) {
      case "title":
        return (
          <div className="flex flex-col">
            <p className="text-sm font-black text-foreground uppercase tracking-tight">{post.title}</p>
            <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mt-0.5">UUID: {post.id}</p>
          </div>
        );
      case "slug":
        return <code className="text-[10px] font-mono text-primary font-bold bg-primary/10 px-2 py-0.5 rounded border border-primary/20">{post.slug}</code>;
      case "status":
        return (
          <Chip
            className="capitalize font-black text-[10px] tracking-widest h-6"
            color={post.published ? "success" : "default"}
            size="sm"
            variant="flat"
          >
            {post.published ? "ONLINE" : "DRAFT"}
          </Chip>
        );
      case "updatedAt":
        return (
          <span className="text-[10px] font-bold text-foreground/40 uppercase tracking-tighter">
            {post.updatedAt ? new Date(post.updatedAt).toLocaleDateString() : "NEVER"}
          </span>
        );
      case "actions":
        return (
          <div className="flex items-center justify-end gap-3">
            <Button
              as={Link}
              to={`/blog/${post.slug}`}
              size="sm"
              variant="flat"
              className="bg-primary/10 text-primary border border-primary/10 font-black text-[10px] uppercase tracking-widest h-8 px-4"
            >
              Modify
            </Button>
            <Button
              size="sm"
              variant="flat"
              className="font-black text-[10px] uppercase tracking-widest h-8 px-4 border border-divider"
              color={post.published ? "warning" : "success"}
              onPress={() => mToggle.mutate({ id: post.id, published: !post.published })}
              isLoading={mToggle.isPending && mToggle.variables?.id === post.id}
            >
              {post.published ? "OFFLINE" : "PUBLISH"}
            </Button>
            {user?.role === "SUPER_ADMIN" && (
              <Button
                size="sm"
                variant="flat"
                color="danger"
                className="font-black text-[10px] uppercase tracking-widest h-8 px-4 border border-danger/10"
                onPress={() => {
                  if (confirm("Delete this post?")) mDel.mutate(post.id);
                }}
                isLoading={mDel.isPending && mDel.variables === post.id}
              >
                Erase
              </Button>
            )}
          </div>
        );
      default:
        return post[columnKey];
    }
  }, [user, mToggle, mDel]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Editorial Desk</h2>
          <p className="text-[10px] font-bold text-foreground/40 mt-1 uppercase tracking-[0.2em]">Content Strategy & Narrative Control</p>
        </div>
        <Button
          as={Link}
          to="/blog/new"
          color="primary"
          className="font-black uppercase tracking-widest text-[10px] h-10 px-6 shadow-lg shadow-primary/20"
        >
          Draft New Article
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Input
          isClearable
          className="w-full md:max-w-[400px]"
          placeholder="SEARCH CONTENT NODES..."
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
          Synchronize
        </Button>
      </div>

      <Card className="bg-content1 border-divider shadow-sm overflow-hidden">
        <CardBody className="p-0 overflow-x-auto">
          <Table
            aria-label="Editorial table"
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
                    column.uid === "slug" || column.uid === "updatedAt"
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
              emptyContent={<p className="text-[10px] font-black uppercase text-foreground/30 py-16">No editorial assets identified.</p>}
            >
              {(item) => (
                <TableRow key={item.id} className="hover:bg-primary/5 transition-colors cursor-default">
                  {(columnKey) => (
                    <TableCell
                      className={
                        columnKey === "slug" || columnKey === "updatedAt"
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

      {q.isError && (
        <p className="text-[10px] font-black uppercase text-red-500 bg-red-500/5 p-4 rounded-xl border border-red-500/10 tracking-[0.1em]">
          Operational Failure: Metadata synchronization with editorial nodes interrupted.
        </p>
      )}
    </div>
  );
}
