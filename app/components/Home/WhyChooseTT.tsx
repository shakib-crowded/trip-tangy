import Image from "next/image";

export default function WhyChooseTT() {
  return (
    <section className="py-12 px-4 md:px-8 bg-white">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-8">
        <div className="w-full md:w-1/2">
          <Image
            src="/images/why_choose_tt.png"
            alt="Discover and book your perfect hotel with Trip Tangy"
            className="rounded-2xl shadow-lg w-full h-auto object-cover"
            width="1536"
            height="1024"
          />
        </div>

        {/* Right Side - Heading and Paragraph */}
        <div className="w-full md:w-1/2">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Why Choose <span className="text-primary">TripTangy.com</span>
          </h2>
          <p className="text-gray-600 text-base md:text-lg leading-relaxed">
            TripTangy.com is a hotel booking platform committed to making hotel
            reservations simple, convenient, and affordable. We bring together a
            wide range of hotels, from budget-friendly stays to premium
            accommodations, helping travellers find the perfect place to stay
            for every occasion. Our goal is to make hotel booking seamless with
            transparent pricing, reliable reservations, and a hassle-free
            booking experience. Whether you&apos;re planning a business trip, a
            family vacation, or a weekend getaway, Trip Tangy makes finding and
            booking the right hotel easier than ever. We believe every great
            journey begins with the perfect stay, and we&apos;re here to make
            sure you find yours. At Trip Tangy, your comfort, convenience, and
            satisfaction always come first.
          </p>
        </div>
      </div>
    </section>
  );
}
