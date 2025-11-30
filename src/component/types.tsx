// types.ts

export type ReorderStreamEvent =
  | { type: "optimistic" }
  | { type: "progress"; message?: string; ratio?: number }
  | { type: "committed"; message?: string }
  | { type: "error"; message?: string; rollback?: boolean };

export type ReorderRequest<TId = string | number> = {
  fromIndex: number;
  toIndex: number;
  orderedIds: TId[];
};

export type ReorderStreamFn<TId = string | number> = (
  req: ReorderRequest<TId>
) => AsyncIterable<ReorderStreamEvent> | Promise<void> | void;

// ✅ 새로 추가: 외부에서 애니메이션 정렬할 수 있는 컨트롤러
export interface ReorderController<TItem, TId = string | number> {
  /** 최종 순서(orderedIds)에 맞게, 항목을 하나씩 옮기며 애니메이션 정렬 */
  animateToOrder(
    orderedIds: TId[],
    options?: {
      stepDelayMs?: number; // 단계 간 딜레이
    }
  ): Promise<void>;
}

export interface ReorderableListProps<TItem, TId = string | number> {
  items: TItem[];
  getId: (item: TItem) => TId;
  onItemsChange?: (items: TItem[]) => void;

  streamReorder?: ReorderStreamFn<TId>; // (원래 있던 것)

  axis?: "y" | "x";

  renderItem: (ctx: {
    item: TItem;
    index: number;
    isDragging: boolean;
    isAiActive?: boolean; // ✅ AI가 지금 이 아이템을 옮기는 중인지
    dragHandleProps: React.HTMLAttributes<HTMLElement>;
  }) => React.ReactNode;

  components?: {
    ListWrapper?: React.ComponentType<React.HTMLAttributes<HTMLDivElement>>;
    ItemWrapper?: React.ComponentType<React.HTMLAttributes<HTMLDivElement>>;
  };

  onStreamEvent?: (event: ReorderStreamEvent) => void;

  // ✅ 새로 추가: 라이브러리 내부 컨트롤러를 외부로 꺼내주는 콜백
  onController?: (controller: ReorderController<TItem, TId>) => void;
}
