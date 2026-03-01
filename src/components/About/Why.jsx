import React from "react";

const COLORS = {
  primary: "#1f8a71",
};

export default function Why() {
  return (
    <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
            <h3 className="text-3xl md:text-5xl font-bold text-center mb-10">Kenalan dengan Smart ERTE</h3>
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <video
                    src="/videos/pengenalan-smart-erte.mp4"
                    controls
                    poster="/videos/image-featured.png"
                    className="w-full h-auto"
                />
            </div>
        </div>
    </section>

  );
}
