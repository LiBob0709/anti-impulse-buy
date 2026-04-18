"use client";

import { useState, useRef } from "react";
import {
  Clock,
  Wallet,
  AlertCircle,
  ShieldCheck,
  Loader2,
  RotateCcw,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface EvaluationResult {
  workDaysEquivalent: string;
  opportunityCost: string;
  soulQuestions: string[];
  impulseScore: number;
  finalVerdict: string;
}

const QUICK_EXAMPLES = [
  { name: "戴森吹风机", price: 2999 },
  { name: "iPhone 16 Pro", price: 8999 },
  { name: "Switch 2", price: 2599 },
  { name: "lululemon 瑜伽裤", price: 850 },
  { name: "泡泡玛特盲盒", price: 69 },
];

export default function Home() {
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("");
  const [salary, setSalary] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !price.trim()) return;

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: productName.trim(),
          price: Number(price),
          salary: salary ? Number(salary) : undefined,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || "服务异常，请稍后再试");
      }

      const data: EvaluationResult = await res.json();
      setResult(data);

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "分析失败，请检查网络连接后重试");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (name: string, itemPrice: number) => {
    setProductName(name);
    setPrice(String(itemPrice));
    setResult(null);
    setError("");
  };

  const handleReset = () => {
    setProductName("");
    setPrice("");
    setSalary("");
    setResult(null);
    setError("");
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-red-500";
    if (score >= 50) return "text-amber-500";
    return "text-emerald-500";
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "[&_[data-slot=progress-indicator]]:bg-red-500";
    if (score >= 50) return "[&_[data-slot=progress-indicator]]:bg-amber-500";
    return "[&_[data-slot=progress-indicator]]:bg-emerald-500";
  };

  const getScoreEmoji = (score: number) => {
    if (score >= 80) return "🔥";
    if (score >= 50) return "🤔";
    return "✅";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "冲动警告！强烈建议冷静 48 小时再决定";
    if (score >= 50) return "有点上头了，建议先加购物车冷静一下";
    return "这笔消费比较理性，可以考虑入手";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-50">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:py-16">
        {/* Hero */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm text-slate-500 ring-1 ring-slate-200/60 backdrop-blur">
            <ShieldCheck className="h-4 w-4 text-blue-500" />
            守护你的钱包
          </div>
          <h1 className="mb-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            冲动消费冷静器
          </h1>
          <p className="text-lg text-slate-500">
            为你的钱包踩一脚刹车 🛑
          </p>
        </div>

        {/* Quick Examples */}
        <div className="mb-6">
          <p className="mb-2.5 text-center text-xs font-medium text-slate-400">
            热门种草 · 点击快速体验
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {QUICK_EXAMPLES.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => handleQuickFill(item.name, item.price)}
                className="rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200/60 backdrop-blur transition-all hover:bg-white hover:ring-blue-300 hover:text-blue-600 active:scale-95"
              >
                {item.name} ¥{item.price}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <Card className="mb-8 border-0 bg-white/70 shadow-lg shadow-slate-200/50 backdrop-blur">
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="product">想买什么？</Label>
                <Input
                  id="product"
                  placeholder="例如：戴森吹风机"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">预期价格（元）</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="2999"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salary">你的月薪（元）</Label>
                  <Input
                    id="salary"
                    type="number"
                    min="0"
                    placeholder="不填默认 8000"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  className="flex-1 text-base"
                  size="lg"
                  disabled={loading || !productName.trim() || !price.trim()}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      理智生成中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      帮我冷静一下
                    </>
                  )}
                </Button>
                {(result || productName || price) && !loading && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={handleReset}
                    className="shrink-0"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Error */}
        {error && (
          <div className="mb-8 rounded-xl bg-red-50 p-4 text-center text-sm text-red-600 ring-1 ring-red-100">
            {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <div ref={resultRef} className="space-y-4">
            {/* 报告标题 */}
            <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-400">
              <TrendingDown className="h-4 w-4" />
              <span>冷静分析报告 · {productName}</span>
            </div>

            {/* 打工折算 */}
            <Card className="border-0 bg-white/70 shadow-md shadow-slate-200/50 backdrop-blur transition-all hover:shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>打工折算</CardTitle>
                    <CardDescription>这东西值你打多久的工？</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-medium leading-relaxed text-slate-800">
                  {result.workDaysEquivalent}
                </p>
              </CardContent>
            </Card>

            {/* 机会成本 */}
            <Card className="border-0 bg-white/70 shadow-md shadow-slate-200/50 backdrop-blur transition-all hover:shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>机会成本</CardTitle>
                    <CardDescription>这笔钱还能干点啥？</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-medium leading-relaxed text-slate-800">
                  {result.opportunityCost}
                </p>
              </CardContent>
            </Card>

            {/* 灵魂拷问 */}
            <Card className="border-0 bg-white/70 shadow-md shadow-slate-200/50 backdrop-blur transition-all hover:shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>灵魂拷问</CardTitle>
                    <CardDescription>扪心自问三连</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {result.soulQuestions.map((q, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-slate-700"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-700">
                        {i + 1}
                      </span>
                      <span className="text-[15px] leading-relaxed">{q}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 冲动指数 */}
            <Card className="border-0 bg-white/70 shadow-md shadow-slate-200/50 backdrop-blur transition-all hover:shadow-lg">
              <CardHeader>
                <CardTitle className="text-center">
                  冲动指数 {getScoreEmoji(result.impulseScore)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-end justify-center gap-1">
                  <span
                    className={`text-5xl font-bold tabular-nums ${getScoreColor(result.impulseScore)}`}
                  >
                    {result.impulseScore}
                  </span>
                  <span className="mb-1.5 text-lg text-slate-400">/ 100</span>
                </div>

                <Progress
                  value={result.impulseScore}
                  className={getProgressColor(result.impulseScore)}
                />

                <p className="text-center text-sm font-semibold text-slate-600">
                  {getScoreLabel(result.impulseScore)}
                </p>

                <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
                  <p className="text-center text-[15px] font-medium leading-relaxed text-slate-700">
                    &ldquo;{result.finalVerdict}&rdquo;
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* 再来一次 */}
            <div className="pt-2 text-center">
              <Button
                variant="outline"
                onClick={handleReset}
                className="rounded-full px-6"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                再测一个
              </Button>
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="mt-12 text-center text-xs text-slate-400">
          理性消费，从每一次决定开始 ✨
        </p>
      </div>
    </div>
  );
}
