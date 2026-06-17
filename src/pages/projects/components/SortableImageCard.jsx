import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button, Chip, Card, CardBody } from "@heroui/react";
import { getImageUrl } from "../../../api/http";

export default function SortableImageCard({ img, isFeatured, onSetFeatured, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: img.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group"
    >
      <Card className="bg-content1 border-divider overflow-hidden shadow-xl">
        <div className="relative aspect-video">
          <img
            src={getImageUrl(img.imageUrl)}
            alt="project"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            draggable={false}
          />
          {isFeatured && (
            <Chip
              size="sm"
              color="success"
              variant="flat"
              className="absolute top-3 left-3 font-black text-[10px] uppercase tracking-widest bg-emerald-500/20 backdrop-blur-md"
            >
              Main Identity
            </Chip>
          )}
          <div
            {...attributes}
            {...listeners}
            className="absolute top-3 right-3 p-2 rounded-xl bg-black/60 border border-white/20 opacity-0 group-hover:opacity-100 transition-all cursor-grab active:cursor-grabbing hover:bg-black/80 backdrop-blur-md"
          >
            <span className="text-white text-xs">⠿</span>
          </div>
        </div>

        <CardBody className="p-4">
          <div className="flex gap-2">
            <Button
              color="primary"
              className="flex-1 font-black text-[10px] uppercase tracking-widest h-9 shadow-lg shadow-primary/20"
              onPress={onSetFeatured}
              variant="solid"
            >
              Set Main
            </Button>
            <Button
              className="font-black text-[10px] uppercase tracking-widest h-9 border border-danger/10"
              color="danger"
              variant="flat"
              onPress={onDelete}
            >
              Erase
            </Button>
          </div>
          <p className="text-[8px] text-foreground/30 mt-3 truncate font-mono uppercase font-bold tracking-widest leading-none bg-content2/40 p-1.5 rounded-lg border border-divider">
            ID: {img.id || img.imageUrl}
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
