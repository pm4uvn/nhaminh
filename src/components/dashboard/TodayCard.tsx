"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, MapPin, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useAppStore } from "@/lib/store";
import { useWeatherUi } from "@/lib/weather-store";
import { weatherCodeMeta, rainAdvisory } from "@/lib/weather";
import { getFullLunarInfo } from "@/lib/lunar-calendar";
import { LunarDateDetailSheet } from "@/components/calendar/LunarDateDetailSheet";
import { WeatherDetailSheet } from "@/components/weather/WeatherDetailSheet";

/** Gộp ngày/âm lịch + thời tiết hiện tại vào chung 1 hàng gọn, đặt đầu trang. */
export function TodayCard() {
  const location = useAppStore((s) => s.homeProfile?.location);
  const { data, loading, error, loadWeather } = useWeatherUi();

  const [lunarOpen, setLunarOpen] = useState(false);
  const [weatherOpen, setWeatherOpen] = useState(false);

  const today = useMemo(() => new Date(), []);
  const info = useMemo(() => getFullLunarInfo(today), [today]);
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (location) loadWeather(location.lat, location.lng);
  }, [location, loadWeather]);

  const timeLabel = clock.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  const dateLabel = today.toLocaleDateString("vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  });

  const meta = data ? weatherCodeMeta(data.current.weatherCode) : null;
  const WeatherIcon = meta?.icon;
  const advisory = data ? rainAdvisory(data.daily) : null;

  return (
    <>
      <Card className="p-0 overflow-hidden">
        <div className="flex items-stretch">
          <button
            onClick={() => setLunarOpen(true)}
            className="flex-1 min-w-0 flex items-center gap-2.5 p-4 text-left"
          >
            <Sparkles size={18} className="text-terracotta shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium capitalize truncate">
                {dateLabel} · {timeLabel}
              </p>
              <p className="text-xs text-text-secondary truncate">
                {info.lunar.day}/{info.lunar.month} ÂL · {info.dayCanChi}
              </p>
            </div>
          </button>

          <div className="w-px my-3 bg-border shrink-0" />

          {!location ? (
            <Link
              href="/settings"
              className="flex-1 min-w-0 flex items-center gap-2.5 p-4 text-left"
            >
              <MapPin size={18} className="text-text-secondary shrink-0" />
              <p className="text-xs text-text-secondary truncate">Thêm vị trí để xem thời tiết</p>
            </Link>
          ) : loading && !data ? (
            <div className="flex-1 flex items-center p-4">
              <div className="h-8 w-full animate-pulse rounded-lg bg-surface-2" />
            </div>
          ) : error && !data ? (
            <div className="flex-1 min-w-0 flex items-center p-4">
              <p className="text-xs text-text-secondary truncate">{error}</p>
            </div>
          ) : data && meta && WeatherIcon ? (
            <button
              onClick={() => setWeatherOpen(true)}
              className="flex-1 min-w-0 flex items-center gap-2.5 p-4 text-left"
            >
              <WeatherIcon size={18} className="text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">
                  {data.current.temperature}° {meta.label}
                </p>
                <p className="text-xs text-text-secondary truncate">
                  {location.address ?? "Khu vực nhà bạn"}
                </p>
              </div>
            </button>
          ) : null}
        </div>

        {advisory && (
          <div className="mx-4 mb-4 flex items-start gap-2 rounded-xl bg-warning/10 px-3 py-2.5">
            <AlertTriangle size={15} className="text-warning mt-0.5 shrink-0" />
            <p className="text-xs text-text-primary leading-relaxed">{advisory}</p>
          </div>
        )}
      </Card>

      <LunarDateDetailSheet
        open={lunarOpen}
        onClose={() => setLunarOpen(false)}
        info={info}
        date={today}
      />
      <WeatherDetailSheet open={weatherOpen} onClose={() => setWeatherOpen(false)} />
    </>
  );
}
