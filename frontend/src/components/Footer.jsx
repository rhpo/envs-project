const Footer = () => {
  return (
    <footer className="bg-text text-cream py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-bold text-royalblue mb-4">RahimTravel</h3>
            <p className="text-sm">Take your trips to another level</p>
          </div>
          <div>
            <h4 className="font-bold mb-3">Contact</h4>
            <p className="text-sm mb-2">Email: contact@RahimTravel-algerie.dz</p>
            <p className="text-sm mb-2">Tél: +213 55555555</p>
            <div className="flex space-x-4 mt-4">
              <a href="#" className="hover:text-royalblue transition">Facebook</a>
              <a href="#" className="hover:text-royalblue transition">Instagram</a>
            </div>
          </div>
        </div>
        <div className="border-t border-secondary mt-8 pt-6 text-center text-sm">
          <p>&copy; 2025 RahimTravel. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
