// ReorderableList.tsx
"use client";

import React from "react";
import {
  DndContext,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";

type IdLike = string | number;

export interface ReorderableListProps<TItem> {
  items: TItem[];
  getId: (item: TItem) => IdLike;
  onItemsChange: (items: TItem[]) => void;
  renderItem: (ctx: {
    item: TItem;
    index: number;
    isDragging: boolean;
    dragHandleProps: React.HTMLAttributes<HTMLElement>;
  }) => React.ReactNode;
}

interface SortableItemProps<TItem> {
  id: IdLike;
  index: number;
  item: TItem;
  renderItem: ReorderableListProps<TItem>["renderItem"];
}

function SortableItem<TItem>({
  id,
  index,
  item,
  renderItem,
}: SortableItemProps<TItem>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  // dnd-kit이 "드래그 중인 아이템"에 적용하는 transform/transition
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    // 1️⃣ dnd-kit 전용 래퍼: 위치 이동(transform)을 담당
    <div ref={setNodeRef} style={style}>
      {/* 2️⃣ framer-motion 래퍼: 리스트 순서 변경 시 레이아웃 애니메이션 담당 */}
      <motion.div
        layout={!isDragging} // 드래그 중에는 layout 애니메이션 끔
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
      >
        {renderItem({
          item,
          index,
          isDragging,
          dragHandleProps: {
            ...attributes,
            ...listeners,
            style: { cursor: "grab" },
          },
        })}
      </motion.div>
    </div>
  );
}

export function ReorderableList<TItem>({
  items,
  getId,
  onItemsChange,
  renderItem,
}: ReorderableListProps<TItem>) {
  const sensors = useSensors(
    // 데스크탑: 마우스 드래그
    useSensor(MouseSensor, {
      activationConstraint: { distance: 5 },
    }),
    // 모바일/태블릿: 터치 드래그 (짧게 누르고 조금 움직이면 시작)
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150, // 150ms 길게 누르면 드래그 시작
        tolerance: 5, // 이 정도 오차까진 허용
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    const oldIndex = items.findIndex(
      (item) => String(getId(item)) === String(active.id)
    );
    const newIndex = items.findIndex(
      (item) => String(getId(item)) === String(over.id)
    );
    if (oldIndex === -1 || newIndex === -1) return;

    const newItems = arrayMove(items, oldIndex, newIndex);
    onItemsChange(newItems);
  };

  const ids = items.map((i) => getId(i));

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div>
          {items.map((item, index) => (
            <SortableItem
              key={String(getId(item))}
              id={getId(item)}
              index={index}
              item={item}
              renderItem={renderItem}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
