import { Link } from "react-router-dom";

function ServiceCard({ service }) {
  return (
    <div
      className="group bg-white rounded-2xl overflow-hidden border border-[#E8E2F5]
                 shadow-sm transition-all duration-300 ease-out
                 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-[#D9C9F0]/40
                 hover:border-[#D9C9F0]"
    >
      {/* Image */}
      {service.image && (
        <div className="overflow-hidden h-48">
          <img
            src={service.image}
            alt={service.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
      )}

      {/* Content */}
      <div className="p-6">
        <h2 className="text-xl font-serif font-semibold text-[#2A1B4D]">
          {service.title}
        </h2>

        <p className="text-[#6B6280] mt-2.5 leading-relaxed text-[15px]">
          {service.description}
        </p>

        {/* Price + Duration */}
        <div className="flex justify-between items-center mt-6 pt-5 border-t border-[#EFEAF9]">
          <div>
            <p className="text-2xl font-bold text-[#B8860B]">
              ₹{service.price}
            </p>
            <p className="text-sm text-[#9891A8]">
              {service.duration} Minutes
            </p>
          </div>

          <Link
            to={`/booking/${service.id}`}
            className="bg-[#2A1B4D] text-white px-5 py-2.5 rounded-lg font-semibold text-sm
                       transition-all duration-300
                       hover:bg-[#3A2566]"
          >
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ServiceCard;