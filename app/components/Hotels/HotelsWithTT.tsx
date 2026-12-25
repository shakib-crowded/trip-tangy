import Image from "next/image";

export default function HotelsWithTT() {
  return (
    <section className="py-12 px-4 md:px-8 bg-white">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-8">
        {/* Left Side - Image */}
        <div className="w-full md:w-1/2">
          <Image
            src="/images/hotel_discounts_banner.png"
            alt="Hotel Discounts Banner"
            className="rounded-2xl shadow-lg w-full h-auto object-cover"
            width="1500"
            height="1000"
          />
        </div>

        {/* Right Side - Heading and Paragraph */}
        <div className="w-full md:w-1/2">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Hotels with <span className="text-primary">TripTangy.com</span>
          </h2>
          <p className="text-gray-600 text-base md:text-lg leading-relaxed">
            Find your perfect stay with <b>Trip Tangy</b>, whether you&apos;re looking for a comfortable budget hotel, a cosy getaway, or a luxurious resort. We make hotel booking simple, helping you find the right place to stay without stretching your budget. From family vacations and romantic escapes to business trips and weekend breaks, explore hotel options that suit your plans and preferences. Enjoy comfortable stays, great prices, easy booking, and flexible cancellation options at selected hotels. With transparent pricing and support whenever you need it, booking your next stay feels easier from start to finish. Because at Trip Tangy, we believe every great trip begins with the right stay.
          </p>
        </div>
      </div>
    </section>
  );
}
