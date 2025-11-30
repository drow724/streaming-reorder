// app/api/mock-reorder/route.ts
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Item = { id: number; title: string };

export async function POST(req: Request) {
  const { items } = (await req.json()) as { items: Item[] };
  const encoder = new TextEncoder();

  // 여기서는 그냥 "id 역순"으로 정렬했다고 가정 (AI가 분석한 척)
  const reordered = [...items].sort((a, b) => b.id - a.id);
  const orderedIds = reordered.map((i) => i.id);

  const intro =
    `🤖 AI가 리스트를 분석하고 있습니다...\n\n` +
    `현재 아이템:\n` +
    items.map((i) => `- (${i.id}) ${i.title}`).join("\n") +
    `\n\n` +
    `중요도가 높은 항목을 위로 재배치할게요.\n\n`;
  const outro = `\n\n분석 완료!\n` + `ORDER: ${JSON.stringify(orderedIds)}\n`; // <-- 이 줄에서 최종 순서를 넘겨줌

  const fullText = intro + outro;
  const tokens = fullText.split(""); // 글자 단위로 쪼개서 스트리밍

  const stream = new ReadableStream({
    async start(controller) {
      for (const ch of tokens) {
        controller.enqueue(encoder.encode(ch));
        await sleep(25);
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
