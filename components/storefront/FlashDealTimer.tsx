"use client";

import { useState, useEffect } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const calculateTimeLeft = (endTime: string): TimeLeft | null => {
  const difference = +new Date(endTime) - +new Date();
  if (difference <= 0) return null;

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};

const TimeBox = ({ value, label }: { value: number, label: string }) => (
  <div className="flex flex-col items-center">
    <span className="bg-[#003e86] text-white px-2 py-1 rounded font-bold text-sm w-10 text-center">{String(value).padStart(2, '0')}</span>
    <span className="text-[10px] text-[#737783] mt-1 uppercase">{label}</span>
  </div>
);

export default function FlashDealTimer({ endTime }: { endTime: string }) {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(calculateTimeLeft(endTime));

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(endTime));
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  if (!mounted) return null;

  if (!timeLeft) {
    return <span className="text-sm font-medium text-red-600">Flash Deal has ended!</span>;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-[#737783] font-medium uppercase tracking-wider">Ends In:</span>
      <div className="flex gap-2 text-[#003e86]">
        <TimeBox value={timeLeft.days} label="Days" />
        <TimeBox value={timeLeft.hours} label="Hours" />
        <TimeBox value={timeLeft.minutes} label="Mins" />
        <TimeBox value={timeLeft.seconds} label="Secs" />
      </div>
    </div>
  );
}