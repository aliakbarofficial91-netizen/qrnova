
import {Link} from 'react-router-dom';

const services = [
  {
    title: 'Website QR Code',
    price: '$5',
    description: 'Convert your website link into a professional QR code.',
  },
  {
    title: 'WhatsApp QR Code',
    price: '$5',
    description: 'Let customers contact your business directly on WhatsApp.',
  },
  {
    title: 'WiFi QR Code',
    price: '$5',
    description: 'Allow customers to connect to your WiFi easily.',
  },
  {
    title: 'Google Review QR',
    price: '$10',
    description: 'Make it easier for customers to leave Google reviews.',
  },
  {
    title: 'Restaurant Menu QR',
    price: '$15',
    description: 'Give customers quick access to your digital menu.',
  },
  {
    title: 'Business QR Package',
    price: '$25',
    description: 'A collection of branded QR codes for your business.',
  },
];

export function BusinessServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-semibold text-indigo-600">
          QRNOVA BUSINESS SOLUTIONS
        </p>
        <h1 className="mt-3 text-4xl font-bold">
          Professional QR Code Services for Your Business
        </h1>
        <p className="mt-5 text-slate-600 dark:text-slate-300">
          Get custom QR codes for your website, restaurant, shop and business.
          Simple solutions to connect with your customers.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <div
            key={service.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-xl font-bold">{service.title}</h2>
            <p className="mt-3 text-3xl font-bold text-indigo-600">
              {service.price}
            </p>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              {service.description}
            </p>
            <Link
              to="/contact"
              className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              Order Now
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-16 rounded-2xl bg-indigo-600 px-6 py-12 text-center text-white">
        <h2 className="text-3xl font-bold">
          Need a Custom QR Solution?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-indigo-100">
          Contact QRNOVA and tell us what your business needs.
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-block rounded-lg bg-white px-7 py-3 font-bold text-indigo-700"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
