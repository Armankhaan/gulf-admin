import { Button, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Chip, Spinner, Card, CardBody, Input, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure, Select, SelectItem } from "@heroui/react";
import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createUser, deleteUser, listUsers, updateUserRole } from "../../api/users";

const ROLES = [
  { label: "Super Admin", value: "SUPER_ADMIN" },
  { label: "Editor", value: "EDITOR" },
];

export default function UsersList() {
  const qc = useQueryClient();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [qText, setQText] = React.useState("");

  const [form, setForm] = React.useState({
    name: "",
    email: "",
    password: "",
    role: "EDITOR",
  });

  const q = useQuery({
    queryKey: ["users"],
    queryFn: listUsers,
  });

  const rows = React.useMemo(() => {
    const list = Array.isArray(q.data) ? q.data : [];
    const t = qText.trim().toLowerCase();
    if (!t) return list;
    return list.filter((u) =>
      [u.name, u.email, u.role].filter(Boolean).some((s) => String(s).toLowerCase().includes(t))
    );
  }, [q.data, qText]);

  const mCreate = useMutation({
    mutationFn: () => createUser(form),
    onSuccess: async () => {
      onOpenChange(false);
      setForm({ name: "", email: "", password: "", role: "EDITOR" });
      await qc.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const mRole = useMutation({
    mutationFn: ({ id, role }) => updateUserRole(id, role),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const mDelete = useMutation({
    mutationFn: (id) => deleteUser(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const columns = [
    { name: "USER", uid: "name" },
    { name: "ROLE", uid: "role" },
    { name: "ACTIONS", uid: "actions" },
  ];

  const renderCell = React.useCallback((user, columnKey) => {
    switch (columnKey) {
      case "name":
        return (
          <div className="flex flex-col">
            <p className="text-bold text-sm">{user.name || "-"}</p>
            <p className="text-bold text-xs text-default-400">{user.email || "-"}</p>
          </div>
        );
      case "role":
        return (
          <Select
            aria-label="Change Role"
            size="sm"
            variant="bordered"
            selectedKeys={[user.role]}
            className="max-w-[150px]"
            onSelectionChange={(keys) => {
              const selectedRole = Array.from(keys)[0];
              mRole.mutate({ id: user.id, role: selectedRole });
            }}
          >
            {ROLES.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </Select>
        );
      case "actions":
        return (
          <Button
            size="sm"
            variant="flat"
            color="danger"
            onPress={() => {
              if (confirm("Delete this user?")) mDelete.mutate(user.id);
            }}
            isLoading={mDelete.isPending && mDelete.variables === user.id}
          >
            Delete
          </Button>
        );
      default:
        return user[columnKey];
    }
  }, [mRole, mDelete]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Access Management</h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Create and manage admin workspace access.</p>
        </div>
        <Button
          onPress={onOpen}
          color="primary"
          className="font-black uppercase tracking-widest text-[10px] h-10 px-6 shadow-lg shadow-primary/20"
        >
          + New Member
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          isClearable
          className="w-full md:max-w-[400px]"
          placeholder="Search identity database..."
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
            aria-label="Users list"
            removeWrapper
            classNames={{
              th: "bg-transparent text-foreground/50 border-b border-divider uppercase text-[10px] font-black tracking-[0.2em] h-12 px-6",
              td: "px-6 py-4 border-b border-divider/50",
            }}
          >
            <TableHeader columns={columns}>
              {(column) => (
                <TableColumn key={column.uid} align={column.uid === "actions" ? "end" : "start"}>
                  {column.name}
                </TableColumn>
              )}
            </TableHeader>
            <TableBody
              items={rows}
              isLoading={q.isLoading}
              loadingContent={<Spinner label="Loading database..." />}
              emptyContent={!q.isLoading && "No users found."}
            >
              {(item) => (
                <TableRow key={item.id} className="hover:bg-white/5 transition-colors">
                  {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardBody>
      </Card>

      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        className="bg-content1 border border-divider"
        backdrop="blur"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1 text-foreground font-black uppercase tracking-tight">Create New User</ModalHeader>
              <ModalBody className="gap-5">
                <Input
                  label="Full Name"
                  placeholder="Enter name"
                  variant="flat"
                  value={form.name}
                  onValueChange={(val) => setForm((p) => ({ ...p, name: val }))}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
                <Input
                  label="Email Address"
                  placeholder="Enter email"
                  variant="flat"
                  type="email"
                  value={form.email}
                  onValueChange={(val) => setForm((p) => ({ ...p, email: val }))}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
                <Input
                  label="Password"
                  placeholder="Enter password"
                  variant="flat"
                  type="password"
                  value={form.password}
                  onValueChange={(val) => setForm((p) => ({ ...p, password: val }))}
                  classNames={{
                    inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors",
                    input: "font-bold text-foreground",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                />
                <Select
                  label="System Role"
                  placeholder="Select a role"
                  variant="flat"
                  selectedKeys={[form.role]}
                  onSelectionChange={(keys) => setForm((p) => ({ ...p, role: Array.from(keys)[0] }))}
                  classNames={{
                    trigger: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors",
                    label: "font-black uppercase text-[10px] tracking-wide"
                  }}
                >
                  {ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </Select>
                {mCreate.isError && (
                  <p className="text-[10px] text-red-600 font-black uppercase tracking-widest bg-red-50 p-3 rounded-xl border border-red-200">
                    {mCreate.error?.response?.data?.message || "Internal server error"}
                  </p>
                )}
              </ModalBody>
              <ModalFooter className="border-t border-divider mt-2">
                <Button variant="flat" onPress={onClose} className="font-black text-[10px] uppercase tracking-widest border border-divider">
                  Cancel
                </Button>
                <Button
                  color="primary"
                  onPress={() => mCreate.mutate()}
                  isLoading={mCreate.isPending}
                  disabled={!form.name || !form.email || !form.password}
                  className="font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 px-6"
                >
                  Add User
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
