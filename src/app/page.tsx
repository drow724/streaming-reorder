"use client";

import React from "react";
import { ReorderableList } from "../component/ReorderableList";
import { Card } from "@/components/ui/card";
import { GripVertical, ChevronUp, X, Search } from "lucide-react";

type Item = { id: number; title: string };

type MainCategory = "wholeTerm" | "variable" | "annuity" | "health";

type MainContract = {
  id: string;
  name: string;
  category: MainCategory;
};

type RiderMaster = {
  id: number;
  title: string;
  description: string;
};

type Customer = {
  id: string;
  name: string;
  birth: string;
  purpose: string;
};

const initialItems: Item[] = [
  { id: 1, title: "첫 번째" },
  { id: 2, title: "두 번째" },
  { id: 3, title: "세 번째" },
  { id: 4, title: "네 번째" },
];

const MAIN_CONTRACTS: MainContract[] = [
  { id: "whole-1", name: "종신보험 1형", category: "wholeTerm" },
  { id: "whole-2", name: "정기보험 2형", category: "wholeTerm" },
  { id: "var-1", name: "변액 종신 1형", category: "variable" },
  { id: "ann-1", name: "연금보험 1형", category: "annuity" },
  { id: "health-1", name: "건강보험 1형", category: "health" },
];

const RIDERS_MASTER: RiderMaster[] = [
  { id: 1, title: "1번 특약 - 암 진단비", description: "암 최초 진단 시 지급" },
  {
    id: 2,
    title: "2번 특약 - 재해 입원비",
    description: "재해로 인한 입원 시",
  },
  { id: 3, title: "3번 특약 - 뇌졸중 진단비", description: "뇌졸중 진단 시" },
  { id: 4, title: "4번 특약 - 수술비", description: "수술 1회당 지급" },
];

// 데모용 고객 목록
const MOCK_CUSTOMERS: Customer[] = [
  {
    id: "C001",
    name: "홍길동",
    birth: "1985-01-01",
    purpose: "가족 생활자금 및 사망 보장",
  },
  {
    id: "C002",
    name: "김철수",
    birth: "1990-03-15",
    purpose: "주택 담보 대출 상환 대비",
  },
  {
    id: "C003",
    name: "이영희",
    birth: "1978-07-22",
    purpose: "은퇴 후 생활자금 및 연금",
  },
  {
    id: "C004",
    name: "박민수",
    birth: "1995-11-30",
    purpose: "재해 및 질병 치료비 대비",
  },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function DemoPage() {
  // 🔍 선택된 고객
  const [selectedCustomer, setSelectedCustomer] =
    React.useState<Customer | null>(null);
  const [isCustomerSearchOpen, setIsCustomerSearchOpen] = React.useState(false);

  // 고객 정보 폼 state (선택된 고객으로 초기화됨)
  const [customerName, setCustomerName] = React.useState("");
  const [customerBirth, setCustomerBirth] = React.useState("");
  const [customerPurpose, setCustomerPurpose] = React.useState("");

  // 주계약
  const [selectedMainCategory, setSelectedMainCategory] =
    React.useState<MainCategory>("wholeTerm");
  const [selectedMain, setSelectedMain] = React.useState<MainContract | null>(
    null
  );
  const [isMainSheetOpen, setIsMainSheetOpen] = React.useState(false);

  // 특약 리스트 (기본은 2,4번)
  const [riders, setRiders] = React.useState<Item[]>([
    { id: 2, title: "2번 특약 - 재해 입원비" },
    { id: 4, title: "4번 특약 - 수술비" },
  ]);
  const ridersRef = React.useRef(riders);
  React.useEffect(() => {
    ridersRef.current = riders;
  }, [riders]);

  // 특약 추가 Bottom Sheet
  const [isRiderSheetOpen, setIsRiderSheetOpen] = React.useState(false);
  const [tempSelectedRiderIds, setTempSelectedRiderIds] = React.useState<
    number[]
  >([]);

  // AI 상태
  const [aiText, setAiText] = React.useState("");
  const [status, setStatus] = React.useState("idle");
  const [isAiRunning, setIsAiRunning] = React.useState(false);

  const currentRiderOptions = RIDERS_MASTER;

  // ---------------------------
  // 고객 선택 로직
  // ---------------------------
  const handleCustomerSelected = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerName(customer.name);
    setCustomerBirth(customer.birth);
    setCustomerPurpose(customer.purpose);
    setIsCustomerSearchOpen(false);
  };

  // ---------------------------
  // 주계약 선택 관련
  // ---------------------------
  const filteredMainContracts = MAIN_CONTRACTS.filter(
    (mc) => mc.category === selectedMainCategory
  );

  const handleSelectMain = (mc: MainContract) => {
    setSelectedMain(mc);
    setIsMainSheetOpen(false);
  };

  // ---------------------------
  // 특약 추가 Bottom Sheet
  // ---------------------------
  const toggleTempRider = (id: number) => {
    setTempSelectedRiderIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  const handleOpenRiderSheet = () => {
    setTempSelectedRiderIds(ridersRef.current.map((r) => r.id));
    setIsRiderSheetOpen(true);
  };

  const handleApplyRiders = () => {
    const selectedMasters = RIDERS_MASTER.filter((r) =>
      tempSelectedRiderIds.includes(r.id)
    );
    const merged: Item[] = [];

    selectedMasters.forEach((m) => {
      merged.push({ id: m.id, title: m.title });
    });

    const unique = Array.from(
      new Map(merged.map((m) => [m.id, m])).values()
    ).sort((a, b) => a.id - b.id);

    setRiders(unique);
    setIsRiderSheetOpen(false);
  };

  // ---------------------------
  // AI "스트리밍" 추천 로직 (1번 → 3번)
  // ---------------------------
  const fakeAiStream = async (current: Item[]): Promise<number[]> => {
    setAiText("");
    setAiText((t) => t + "🤖 AI: 특약 구성을 분석하고 있습니다...\n");
    await sleep(600);

    const aiSequence = [1, 3]; // 데모용 시나리오
    const decided: number[] = [];

    for (const id of aiSequence) {
      setAiText((t) => t + `🤖 AI: ${id}번 특약을 추천합니다.\n`);
      decided.push(id);
      await sleep(700);
    }

    setAiText((t) => t + "🤖 AI: 추천 특약 구성이 완료되었습니다.\n");
    return decided;
  };

  const applyAiStep = (current: Item[], aiId: number): Item[] => {
    const exists = (id: number) => current.some((r) => r.id === id);
    const findMaster = (id: number) =>
      RIDERS_MASTER.find((r) => r.id === id) ?? null;

    let next = [...current];

    if (aiId === 1) {
      const master = findMaster(1);
      if (!master) return next;

      const idx = next.findIndex((r) => r.id === 1);
      if (idx >= 0) {
        const [moved] = next.splice(idx, 1);
        next.unshift(moved);
      } else {
        next.unshift({ id: 1, title: master.title });
      }
      return next;
    }

    if (aiId === 3) {
      const master = findMaster(3);
      if (!master) return next;

      // 2번 삭제
      next = next.filter((r) => r.id !== 2);

      const idx1 = next.findIndex((r) => r.id === 1);
      const idx3 = next.findIndex((r) => r.id === 3);
      const targetIndex = idx1 >= 0 ? idx1 + 1 : 0;

      if (idx3 >= 0) {
        const [moved] = next.splice(idx3, 1);
        const insertIndex = idx3 < targetIndex ? targetIndex - 1 : targetIndex;
        next.splice(insertIndex, 0, moved);
      } else {
        next.splice(targetIndex, 0, { id: 3, title: master.title });
      }
      return next;
    }

    const master = findMaster(aiId);
    if (master && !exists(aiId)) {
      next.push({ id: aiId, title: master.title });
    }
    return next;
  };

  const handleAiAnalyze = async () => {
    if (isAiRunning) return;
    setIsAiRunning(true);
    setStatus("AI 분석 요청 중...");

    const sequence = await fakeAiStream(ridersRef.current);
    setStatus("AI 추천을 적용하는 중...");

    let current = ridersRef.current;

    for (const aiId of sequence) {
      current = applyAiStep(current, aiId);
      setRiders(current);
      await sleep(700);
    }

    setStatus("AI 특약 구성 완료 ✅");
    setIsAiRunning(false);
  };

  // ---------------------------
  // 첫 진입: 고객 검색 버튼만 노출
  // ---------------------------
  if (!selectedCustomer) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="text-center space-y-1">
            <div className="text-sm text-slate-500">
              설계를 시작하려면 고객을 먼저 선택해 주세요.
            </div>
          </div>
          <button
            onClick={() => setIsCustomerSearchOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 text-white text-sm font-medium shadow hover:bg-indigo-700"
          >
            <Search size={16} />
            고객 검색
          </button>
        </div>

        {isCustomerSearchOpen && (
          <CustomerSearchModal
            customers={MOCK_CUSTOMERS}
            onClose={() => setIsCustomerSearchOpen(false)}
            onSelect={handleCustomerSelected}
          />
        )}
      </div>
    );
  }

  // ---------------------------
  // 고객 선택 이후: 전체 설계 화면
  // ---------------------------
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
        {/* 상단: 선택된 고객 표시 + 고객 변경 버튼 */}
        <section className="flex items-center justify-between">
          <div className="text-sm text-slate-600">
            <div className="font-semibold">
              {selectedCustomer.name} 고객 설계
            </div>
            <div className="text-xs text-slate-500">
              생년월일 {selectedCustomer.birth} · 목적:{" "}
              {selectedCustomer.purpose}
            </div>
          </div>
          <button
            className="text-xs px-3 py-1.5 rounded-full border bg-white hover:bg-slate-50"
            onClick={() => setIsCustomerSearchOpen(true)}
          >
            고객 변경
          </button>
        </section>
        {/* 고객 검색 모달 (변경 시에도 사용) */}
        {isCustomerSearchOpen && (
          <CustomerSearchModal
            customers={MOCK_CUSTOMERS}
            onClose={() => setIsCustomerSearchOpen(false)}
            onSelect={handleCustomerSelected}
          />
        )}
        {/* 고객 정보 섹션 */}
        <section className="bg-white rounded-xl shadow-sm p-4 md:p-6 space-y-4">
          <h2 className="text-lg font-semibold">고객 정보</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div className="space-y-1">
              <label className="text-xs text-slate-500">이름</label>
              <input
                className="w-full border rounded px-2 py-1 text-sm"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-500">생년월일</label>
              <input
                type="date"
                className="w-full border rounded px-2 py-1 text-sm"
                value={customerBirth}
                onChange={(e) => setCustomerBirth(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-500">가입 목적</label>
              <input
                className="w-full border rounded px-2 py-1 text-sm"
                placeholder="자녀 교육자금, 은퇴 준비 등"
                value={customerPurpose}
                onChange={(e) => setCustomerPurpose(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* 주계약 섹션 */}
        <section className="bg-white rounded-xl shadow-sm p-4 md:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">주계약</h2>
            <button
              className="text-xs px-3 py-1.5 rounded-full border bg-slate-50 hover:bg-slate-100"
              onClick={() => setIsMainSheetOpen(true)}
            >
              주계약 선택
            </button>
          </div>

          <div className="border rounded-lg p-3 text-sm bg-slate-50">
            {selectedMain ? (
              <div>
                <div className="font-medium">{selectedMain.name}</div>
                <div className="text-xs text-slate-500 mt-1">
                  카테고리:{" "}
                  {
                    {
                      wholeTerm: "종신/정기",
                      variable: "변액",
                      annuity: "연금",
                      health: "건강",
                    }[selectedMain.category]
                  }
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500">
                주계약을 선택해 주세요.
              </div>
            )}
          </div>
        </section>
        {/* 🔥 특약 섹션: 주계약 선택 전에는 안내 카드만, 선택 후에만 진짜 섹션 노출 */}
        {selectedMain ? (
          <section className="bg-white rounded-xl shadow-sm p-4 md:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">특약</h2>
              <div className="flex items-center gap-2">
                <button
                  className="text-xs px-3 py-1.5 rounded-full border bg-slate-50 hover:bg-slate-100"
                  onClick={handleOpenRiderSheet}
                  disabled={isAiRunning}
                >
                  특약 추가하기
                </button>
                <button
                  className="text-xs px-3 py-1.5 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                  onClick={handleAiAnalyze}
                  disabled={isAiRunning}
                >
                  {isAiRunning ? "AI 분석 중..." : "AI 분석"}
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500 mb-1">
              드래그로 특약 순서를 바꾸거나, AI 분석 버튼으로 순서를 자동 정렬할
              수 있습니다.
            </div>

            <div className="border rounded-lg p-3 bg-slate-50">
              {riders.length === 0 ? (
                <div className="text-xs text-slate-400">
                  선택된 특약이 없습니다. 특약을 추가해 주세요.
                </div>
              ) : (
                <ReorderableList<Item>
                  items={riders}
                  getId={(i) => i.id}
                  onItemsChange={setRiders}
                  renderItem={({ item, dragHandleProps, isDragging }) => (
                    <Card className="p-2 mb-2 flex-row items-center gap-3 select-none">
                      {/* 🔹 왼쪽 가운데 정렬 드래그 핸들 */}
                      <button
                        {...dragHandleProps}
                        className="
                          flex items-center justify-center
                          h-8 w-6
                          cursor-grab active:cursor-grabbing
                          touch-none
                        "
                        disabled={isAiRunning}
                      >
                        <GripVertical size={16} />
                      </button>

                      {/* 🔹 텍스트도 세로 가운데 정렬 */}
                      <div className="flex-1 flex items-center justify-center">
                        <span className={isDragging ? "opacity-70" : ""}>
                          {item.title}
                        </span>
                      </div>
                    </Card>
                  )}
                />
              )}
            </div>

            <div className="text-xs text-slate-500">status: {status}</div>
            <pre className="text-xs bg-slate-900 text-slate-50 p-2 rounded min-h-[80px] max-h-40 overflow-auto whitespace-pre-wrap">
              {aiText || "(AI 로그가 여기에 표시됩니다.)"}
            </pre>
          </section>
        ) : (
          <section className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <h2 className="text-lg font-semibold mb-2">특약</h2>
            <div className="text-xs text-slate-500">
              먼저 주계약을 선택하면 특약을 추가하고 AI 분석을 사용할 수
              있습니다.
            </div>
          </section>
        )}
      </div>

      {/* --- 주계약 Bottom Sheet --- */}
      {isMainSheetOpen && (
        <BottomSheet
          onClose={() => setIsMainSheetOpen(false)}
          title="주계약 선택"
        >
          <div className="flex gap-2 mb-3 text-xs">
            <TabButton
              active={selectedMainCategory === "wholeTerm"}
              onClick={() => setSelectedMainCategory("wholeTerm")}
            >
              종신/정기
            </TabButton>
            <TabButton
              active={selectedMainCategory === "variable"}
              onClick={() => setSelectedMainCategory("variable")}
            >
              변액
            </TabButton>
            <TabButton
              active={selectedMainCategory === "annuity"}
              onClick={() => setSelectedMainCategory("annuity")}
            >
              연금
            </TabButton>
            <TabButton
              active={selectedMainCategory === "health"}
              onClick={() => setSelectedMainCategory("health")}
            >
              건강
            </TabButton>
          </div>

          <div className="space-y-2">
            {filteredMainContracts.map((mc) => (
              <button
                key={mc.id}
                className="w-full text-left border rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                onClick={() => handleSelectMain(mc)}
              >
                <div className="font-medium">{mc.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  카테고리:{" "}
                  {
                    {
                      wholeTerm: "종신/정기",
                      variable: "변액",
                      annuity: "연금",
                      health: "건강",
                    }[mc.category]
                  }
                </div>
              </button>
            ))}
          </div>
        </BottomSheet>
      )}

      {/* --- 특약 추가 Bottom Sheet --- */}
      {isRiderSheetOpen && (
        <BottomSheet
          onClose={() => setIsRiderSheetOpen(false)}
          title="특약 추가하기"
        >
          <div className="space-y-2 max-h-72 overflow-auto pr-1">
            {currentRiderOptions.map((r) => (
              <label
                key={r.id}
                className="flex items-start gap-2 border rounded-lg px-3 py-2 text-sm hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={tempSelectedRiderIds.includes(r.id)}
                  onChange={() => toggleTempRider(r.id)}
                />
                <div>
                  <div className="font-medium">{r.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {r.description}
                  </div>
                </div>
              </label>
            ))}
          </div>

          <button
            className="mt-3 w-full text-sm py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
            onClick={handleApplyRiders}
          >
            선택한 특약 추가하기
          </button>
        </BottomSheet>
      )}
    </div>
  );
}

/* ===========================
   고객 검색 모달 (중앙 팝업)
   =========================== */

function CustomerSearchModal({
  customers,
  onSelect,
  onClose,
}: {
  customers: Customer[];
  onSelect: (c: Customer) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = React.useState("");

  const filtered =
    query.trim().length === 0
      ? customers
      : customers.filter((c) => c.name.includes(query.trim()));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Search size={16} />
            고객 검색
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100">
            <X size={16} />
          </button>
        </div>
        <div className="text-xs text-slate-500 mb-3">
          고객 이름을 입력하면 아래에 자동완성 결과가 표시됩니다.
        </div>

        <div className="mb-3">
          <input
            autoFocus
            className="w-full border rounded-lg px-3 py-2 text-sm"
            placeholder="예: 홍길동"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="border rounded-lg max-h-64 overflow-auto">
          {filtered.length === 0 ? (
            <div className="text-xs text-slate-400 px-3 py-2">
              검색 결과가 없습니다.
            </div>
          ) : (
            filtered.map((c) => (
              <button
                key={c.id}
                className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 border-b last:border-b-0"
                onClick={() => onSelect(c)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-xs text-slate-500">
                    {c.birth} · {c.id}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{c.purpose}</div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ===========================
   공용 BottomSheet + 탭 버튼
   =========================== */

function BottomSheet({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40">
      <div className="w-full max-w-lg mx-auto rounded-t-2xl bg-white shadow-lg p-4 pt-3 animate-[slideUp_0.2s_ease-out]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1 text-sm font-medium">
            <ChevronUp size={16} />
            {title}
          </div>
          <button onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="text-xs text-slate-500 mb-2">
          아래에서 위로 올라오는 팝업 형태의 선택 영역입니다.
        </div>
        {children}
      </div>
      <style jsx>{`
        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

function TabButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "px-3 py-1.5 rounded-full border text-xs",
        active ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50",
      ].join(" ")}
    >
      {children}
    </button>
  );
}
