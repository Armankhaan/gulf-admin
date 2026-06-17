import { Button, Card, CardBody, Input, Select, SelectItem, Spinner } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { http, getImageUrl } from "../../api/http";

const PAGES = [
  // Dashboard / Homepage related
  { label: "Homepage: Main Hero", value: "home" },
  { label: "Homepage: About Section", value: "home-about" },
  { label: "Homepage: Experience Stat (19+)", value: "home-stats-exp" },
  { label: "Homepage: Other Metrics (850+, etc.)", value: "home-stats-metrics" },
  { label: "Homepage: Client Logos", value: "home-logos" },
  { label: "Homepage: Bottom", value: "home-bottom" },
  { label: "Homepage: Sustainability 1", value: "home-sustainability-1" },
  { label: "Homepage: Sustainability 2", value: "home-sustainability-2" },
  { label: "Homepage: Sustainability 3", value: "home-sustainability-3" },
  { label: "Homepage: Sustainability 4", value: "home-sustainability-4" },
  
  // Projects (Portfolio)
  { label: "Projects: Main Hero", value: "portfolio-hero" },
  { label: "Projects: Bottom", value: "portfolio-bottom" },

  // Services
  { label: "Services Hub: Main Hero", value: "services" },
  { label: "Service: Construction", value: "service-construction" },
  { label: "Service: EPC", value: "service-epc" },
  { label: "Service: Oil & Gas", value: "service-oil-gas" },
  { label: "Service: Renewables", value: "service-renewables" },
  { label: "Service: Telecom", value: "service-telecom" },

  // Blog (News Hub)
  { label: "Blog: Main Hero", value: "news-hero" },

  // Leads (Contact)
  { label: "Leads: Main Hero", value: "contact-hero" },
  { label: "Leads: Offices Data", value: "contact-offices" },

  // Careers Jobs
  { label: "Careers Jobs: Main Hero", value: "careers-hero" },

  // Other internal sections
  { label: "About Us: Main Hero", value: "about-hero" },
  { label: "About Us: Purpose", value: "about-purpose" },
  { label: "About Us: Vision & Values", value: "about-vision" },
  { label: "About Us: Key Facts", value: "about-key-facts" },
  { label: "About Us: Country Data", value: "about-countries" },
  { label: "About Us: Bottom", value: "about-bottom" },
  { label: "Management: Main Hero", value: "mgmt-hero" },
  { label: "Management: Team Members", value: "mgmt-team" },
];

export default function BannerEdit() {
  const [pageKey, setPageKey] = useState("home");
  const [banner, setBanner] = useState(null);
  const [headline, setHeadline] = useState("");
  const [subHeadline, setSubHeadline] = useState("");
  const [ctaLink, setCtaLink] = useState("");
  const [images, setImages] = useState([]);
  const [msg, setMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function load() {
    setIsLoading(true);
    setMsg("");
    try {
      const { data } = await http.get(`/api/banners/${pageKey}`);
      setBanner(data);
      setHeadline(data?.headline || "");
      setSubHeadline(data?.subHeadline || "");
      setCtaLink(data?.ctaLink || "");
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [pageKey]);

  const handleImageChange = (e) => {
    setImages(e.target.files);
  };

  async function save() {
    setIsSaving(true);
    setMsg("");
    const fd = new FormData();
    fd.append("headline", headline);
    fd.append("subHeadline", subHeadline);
    fd.append("ctaLink", ctaLink);
    for (let i = 0; i < images.length; i++) {
      fd.append("images", images[i]);
    }

    try {
      const { data } = await http.post(`/api/banners/${pageKey}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setBanner(data);
      setMsg("Asset successfully published.");
    } catch (error) {
      console.error("Error saving banner:", error);
      setMsg("Sync error. Please retry.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground uppercase">Hero Banners</h2>
          <p className="text-[10px] font-bold text-foreground/50 mt-1 uppercase tracking-[0.2em]">Manage top-fold visuals across the platform.</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Select
            className="w-full sm:w-64"
            label="Target Domain"
            size="sm"
            variant="flat"
            selectedKeys={[pageKey]}
            onSelectionChange={(keys) => setPageKey(Array.from(keys)[0])}
            classNames={{
              trigger: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-11",
              label: "font-black uppercase text-[10px] tracking-wide"
            }}
          >
            {PAGES.map((p) => (
              <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
            ))}
          </Select>
          <Button
            variant="flat"
            onPress={load}
            isLoading={isLoading}
            className="bg-content2 font-black text-foreground/60 uppercase tracking-widest text-[10px] h-11 px-6 border border-divider"
          >
            Refresh Node
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3 bg-content1 border-divider shadow-sm">
          <CardBody className="p-8 space-y-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4">Banner Composition</h3>

            <div className="space-y-6">
              <Input
                label="Headline"
                placeholder="Main banner text"
                variant="flat"
                value={headline}
                onValueChange={setHeadline}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />
              <Input
                label="Sub Headline"
                placeholder="Supporting description"
                variant="flat"
                value={subHeadline}
                onValueChange={setSubHeadline}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />
              <Input
                label="Action Link (CTA)"
                placeholder="/projects, /contact, etc."
                variant="flat"
                value={ctaLink}
                onValueChange={setCtaLink}
                classNames={{
                  inputWrapper: "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "font-bold text-foreground",
                  label: "font-black uppercase text-[10px] tracking-wide"
                }}
              />

              <div className="space-y-3">
                <label className="text-[10px] uppercase font-black tracking-widest text-foreground/40">
                  Surface Assets (Images)
                </label>
                <div className="p-8 rounded-2xl border border-dashed border-divider bg-content2/30 flex flex-col items-center">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="text-[10px] font-black uppercase tracking-widest text-foreground/50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                  />
                  <p className="text-[10px] text-foreground/30 mt-4 font-bold uppercase tracking-widest">Multi-upload enabled for sequence mode</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 pt-6">
              <Button
                color="primary"
                onPress={save}
                isLoading={isSaving}
                className="font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 px-10 h-11"
              >
                Sync with Site
              </Button>
              {msg && (
                <span className={`text-[10px] font-black uppercase tracking-widest ${msg.includes("error") ? "text-red-600" : "text-emerald-600"}`}>
                  {msg}
                </span>
              )}
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2 bg-content1 border-divider shadow-sm">
          <CardBody className="p-8 space-y-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 border-b border-divider pb-4">Live Asset Inventory</h3>

            <div className="space-y-6">
              {banner?.imageUrls && banner.imageUrls.length > 0 ? (
                banner.imageUrls.map((image, idx) => (
                  <div key={idx} className="group relative rounded-2xl overflow-hidden border border-divider shadow-sm">
                    <img src={getImageUrl(image)} alt={`banner ${idx + 1}`} className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-sm">
                      <p className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Active Slot {idx + 1}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 border border-dashed border-divider rounded-2xl bg-content2/20 opacity-40">
                  <p className="text-[10px] font-black text-foreground uppercase tracking-widest italic">Operational Inventory is empty.</p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
