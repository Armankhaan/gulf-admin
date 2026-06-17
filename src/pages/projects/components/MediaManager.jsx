import React, { useMemo, useState } from "react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";
import { Button } from "@heroui/react";
import SortableImageCard from "./SortableImageCard";

export default function MediaManager({ project, onAddMedia, onReorder, onSetFeatured, onDeleteImage }) {
  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const images = useMemo(() => {
    const list = project?.images || project?.media || [];
    return Array.isArray(list) ? list : [];
  }, [project]);

  const ids = useMemo(() => images.map((x) => x.id), [images]);

  async function upload() {
    if (!files.length) return;
    setIsUploading(true);
    try {
      await onAddMedia(files);
      setFiles([]);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl border border-dashed border-divider bg-content2/30 space-y-5">
        <input
          id="file-upload"
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => setFiles(Array.from(e.target.files || []))}
          className="hidden"
        />
        <label
          htmlFor="file-upload"
          className="flex flex-col items-center justify-center cursor-pointer py-6 group"
        >
          <div className="text-3xl mb-4 transition-transform group-hover:scale-110 duration-300">📥</div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground">
            {files.length > 0 ? `${files.length} FILES STAGED` : "SELECT PROJECT IMAGES"}
          </p>
          <p className="text-[10px] text-foreground/40 mt-2 uppercase font-bold tracking-widest">PNG, JPG up to 10MB</p>
        </label>

        <Button
          fullWidth
          color="primary"
          className="font-black uppercase tracking-widest text-[10px] h-11 shadow-lg shadow-primary/20"
          onPress={upload}
          isLoading={isUploading}
          disabled={!files.length}
        >
          Push to Gallery
        </Button>
      </div>

      <div className="flex items-center justify-between text-[10px] uppercase font-black tracking-[0.3em] text-foreground/30 px-1">
        <span>Display Order</span>
        <span>{images.length} Assets</span>
      </div>

      {!images.length ? (
        <div className="text-center py-20 rounded-2xl bg-content2/20 border border-divider border-dashed italic text-foreground/30 text-[10px] font-black uppercase tracking-[0.2em]">
          The operational gallery is empty.
        </div>
      ) : (
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={async (event) => {
            const { active, over } = event;
            if (!over || active.id === over.id) return;

            const oldIndex = ids.indexOf(active.id);
            const newIndex = ids.indexOf(over.id);
            const newOrder = arrayMove(images, oldIndex, newIndex);

            await onReorder(newOrder.map((x) => x.id));
          }}
        >
          <SortableContext items={ids} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {images.map((img) => (
                <SortableImageCard
                  key={img.id}
                  img={img}
                  isFeatured={
                    project?.featuredImageUrl
                      ? project.featuredImageUrl === img.imageUrl
                      : project?.featuredImageId
                        ? project.featuredImageId === img.id
                        : false
                  }
                  onSetFeatured={() => onSetFeatured(img)}
                  onDelete={() => onDeleteImage(img)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
