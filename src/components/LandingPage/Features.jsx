const Features = () => {
  const features = [
    {
      title: "100% Natural",
      description: "Made with pure, organic ingredients sourced responsibly from nature."
    },
    {
      title: "Handcrafted",
      description: "Each product is carefully crafted in small batches for premium quality."
    },
    {
      title: "Cruelty-Free",
      description: "Never tested on animals. Beauty that cares for all living beings."
    },
    {
      title: "Eco-Friendly",
      description: "Sustainable packaging and practices that protect our planet."
    }
  ];

  return (
    <section className="features">
      <h2 className="features-title">Why Choose Natural?</h2>
      <div className="features-grid">
        {features.map((feature, index) => (
          <div key={index} className="feature-card">
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export { Features };


