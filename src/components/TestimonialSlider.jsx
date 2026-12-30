"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { SAMPLE_TESTIMONIALS } from "@/lib/constants";

export default function TestimonialSlider() {
  const [index, setIndex] = useState(0);
  const item = SAMPLE_TESTIMONIALS[index];
  const go = (direction) => setIndex((current) => (current + direction + SAMPLE_TESTIMONIALS.length) % SAMPLE_TESTIMONIALS.length);

  return (
    <div className="testimonial-card">
      <span className="sample-flag">Sample feedback — illustrative content, not verified CareSync reviews</span>
      <Quote size={26} className="quote-icon" />
      <p className="testimonial-quote">{item.quote}</p>
      <div className="testimonial-stars" aria-label={`${item.rating} out of 5`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} size={15} className={i < item.rating ? "star-icon" : "star-muted"} />
        ))}
      </div>
      <div className="testimonial-foot">
        <div>
          <strong>{item.name}</strong>
          <span>{item.role}</span>
        </div>
        <div className="slider-controls">
          <button type="button" className="icon-button" onClick={() => go(-1)} aria-label="Previous testimonial"><ChevronLeft size={17} /></button>
          <button type="button" className="icon-button" onClick={() => go(1)} aria-label="Next testimonial"><ChevronRight size={17} /></button>
        </div>
      </div>
    </div>
  );
}
