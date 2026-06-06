"use client";

import { useEffect, useRef, useState } from "react";

const heroImages = [
  "/assets/store-reception.png",
  "/assets/store-bathing.png",
  "/assets/store-grooming.png"
];

const services = [
  {
    icon: "浴",
    title: "基础洁净浴",
    text: "梳毛、清洁、吹干、耳眼护理、脚底毛和指甲基础处理。",
    price: "¥88 起"
  },
  {
    icon: "剪",
    title: "精修造型",
    text: "结合品种和日常打理习惯修剪，保留舒适活动空间。",
    price: "¥168 起"
  },
  {
    icon: "护",
    title: "皮毛护理",
    text: "针对干燥、打结、换毛期，提供温和护理和开结建议。",
    price: "¥128 起"
  }
];

const testimonials = [
  {
    quote: "第一次洗护前会先让狗狗熟悉环境，吹干也很耐心。接回时毛很蓬松，指甲也处理得很整齐。",
    author: "小柴「豆包」家长"
  },
  {
    quote: "猫咪平时很怕吹风，这次全程有安抚和休息，回家后状态很放松，耳朵也清理得很干净。",
    author: "英短「糯米」家长"
  },
  {
    quote: "预约前会先问毛结和皮肤情况，价格说得很清楚。洗完还提醒我们换毛期要怎么梳。",
    author: "边牧「可乐」家长"
  },
  {
    quote: "造型没有剪得太夸张，保留了狗狗原本的样子，脚底毛和肚皮都修得很细致。",
    author: "泰迪「奶茶」家长"
  }
];

const storeLocation = {
  name: "百分百宠物店",
  address: "上海市浦东新区锦安东路64号",
  lat: 31.2123,
  lng: 121.5376
};

async function getStorePoint() {
  const query = `${storeLocation.name} ${storeLocation.address}`;
  const endpoint = new URL("https://nominatim.openstreetmap.org/search");
  endpoint.searchParams.set("format", "jsonv2");
  endpoint.searchParams.set("limit", "1");
  endpoint.searchParams.set("accept-language", "zh-CN");
  endpoint.searchParams.set("q", query);

  try {
    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error("Geocoding failed");
    }
    const [result] = await response.json();
    if (result?.lat && result?.lon) {
      return {
        lat: Number(result.lat),
        lng: Number(result.lon)
      };
    }
  } catch (error) {
    console.warn("地图地址解析失败，使用备用坐标。", error);
  }

  return {
    lat: storeLocation.lat,
    lng: storeLocation.lng
  };
}

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [toast, setToast] = useState("");
  const mapRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentSlide((slide) => (slide + 1) % heroImages.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTestimonial((index) => (index + 1) % testimonials.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!mapRef.current) {
      return undefined;
    }

    let map;
    let marker;
    let disposed = false;

    async function initMap() {
      const L = await import("leaflet");
      if (disposed || !mapRef.current) {
        return;
      }

      const streetLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors"
      });
      const satelliteLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 19,
          attribution: "Tiles &copy; Esri"
        }
      );
      const fallbackPoint = [storeLocation.lat, storeLocation.lng];
      const shopIcon = L.divIcon({
        className: "",
        html: '<div class="map-pin"><span>店</span></div>',
        iconAnchor: [21, 42],
        iconSize: [42, 42],
        popupAnchor: [0, -36]
      });

      map = L.map(mapRef.current, {
        center: fallbackPoint,
        layers: [streetLayer],
        scrollWheelZoom: true,
        zoom: 16,
        zoomControl: true
      });
      marker = L.marker(fallbackPoint, { icon: shopIcon })
        .addTo(map)
        .bindPopup(`<strong>${storeLocation.name}</strong><span>${storeLocation.address}</span>`)
        .openPopup();
      L.control.layers({ "街道地图": streetLayer, "卫星视角": satelliteLayer }).addTo(map);
      window.setTimeout(() => map.invalidateSize(), 0);

      const point = await getStorePoint();
      if (disposed) {
        return;
      }
      const resolvedPoint = [point.lat, point.lng];
      map.setView(resolvedPoint, 17);
      marker.setLatLng(resolvedPoint).openPopup();
      window.setTimeout(() => map.invalidateSize(), 0);
    }

    initMap();

    return () => {
      disposed = true;
      map?.remove();
    };
  }, []);

  function recordBooking(form) {
    const data = new FormData(form);
    const petName = String(data.get("petName") || "").trim();
    const visitTime = String(data.get("visitTime") || "").trim();
    const formattedVisitTime = visitTime.replace("T", " ");
    const timeText = formattedVisitTime ? `，期望到店时间为 ${formattedVisitTime}` : "";
    setToast(
      petName
        ? `${petName}的预约已记录${timeText}，我们会尽快联系确认。`
        : `预约已记录${timeText}，我们会尽快联系确认。`
    );
    form.reset();
  }

  function handleSubmit(event) {
    event.preventDefault();
    recordBooking(event.currentTarget);
  }

  function handleBookingClick(event) {
    const form = event.currentTarget.form;
    if (!form?.reportValidity()) {
      return;
    }
    recordBooking(form);
  }

  return (
    <>
      <header className="site-header">
        <nav className="nav" aria-label="主导航">
          <a className="brand" href="#top" aria-label="毛茸茸宠物洗护店首页">
            <span className="brand-mark">爪</span>
            <span>毛茸茸洗护</span>
          </a>
          <div className="nav-links">
            <a href="#services">服务</a>
            <a href="#process">流程</a>
            <a href="#booking">预约</a>
          </div>
          <a className="button secondary" href="#booking">立即预约</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-label="宠物洗护店首页横幅">
          {heroImages.map((image, index) => (
            <div
              aria-hidden="true"
              className={`hero-slide${index === currentSlide ? " is-active" : ""}`}
              key={image}
              style={{ backgroundImage: `url('${image}')` }}
            />
          ))}
          <div className="hero-inner">
            <span className="eyebrow">温和洗护 · 精细修剪 · 透明报价</span>
            <h1>让每一只毛孩子干净、舒服、被认真照顾。</h1>
            <p>独立洗护间、低刺激用品、预约制服务。适合猫狗日常清洁、造型修剪、皮毛护理和基础健康观察。</p>
            <div className="hero-actions">
              <a className="button" href="#booking">预约洗护</a>
              <a className="button secondary" href="#services">查看服务</a>
            </div>
            <div className="hero-stats" aria-label="门店优势">
              <div className="stat">
                <strong>45 分钟</strong>
                <span>小型犬基础洗护起</span>
              </div>
              <div className="stat">
                <strong>1 对 1</strong>
                <span>洗护师全程负责</span>
              </div>
              <div className="stat">
                <strong>可视化</strong>
                <span>服务前后状态确认</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="services">
          <div className="section-head">
            <h2>常用洗护服务</h2>
            <p>按体型、毛量和配合度确认最终用时，进店前先沟通，不临时加价。</p>
          </div>
          <div className="service-grid">
            {services.map((service) => (
              <article className="card service-card" key={service.title}>
                <span className="icon" aria-hidden="true">{service.icon}</span>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <div className="price">{service.price}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="band" id="process">
          <div className="section process">
            <div>
              <span className="eyebrow">SERVICE FLOW</span>
              <h2>从进店到接回，每一步都清楚。</h2>
            </div>
            <div className="steps">
              <article className="step">
                <span className="step-number">1</span>
                <div>
                  <h3>到店检查</h3>
                  <p>确认皮肤、耳朵、毛结和情绪状态，记录特殊注意事项。</p>
                </div>
              </article>
              <article className="step">
                <span className="step-number">2</span>
                <div>
                  <h3>温和洗护</h3>
                  <p>使用适配用品分区清洁，控制水温和吹风距离。</p>
                </div>
              </article>
              <article className="step">
                <span className="step-number">3</span>
                <div>
                  <h3>复核交付</h3>
                  <p>接回前说明护理结果，给出居家梳毛和下次预约建议。</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section" aria-label="客户评价">
          <div className="quote">
            <article className="quote-slide" key={testimonials[currentTestimonial].author}>
              <p>“{testimonials[currentTestimonial].quote}”</p>
              <footer>客户评价 · {testimonials[currentTestimonial].author}</footer>
            </article>
            <div className="quote-dots" aria-label="切换客户评价">
              {testimonials.map((testimonial, index) => (
                <button
                  aria-label={`查看${testimonial.author}的评价`}
                  aria-pressed={index === currentTestimonial}
                  className={index === currentTestimonial ? "is-active" : ""}
                  key={testimonial.author}
                  onClick={() => setCurrentTestimonial(index)}
                  type="button"
                />
              ))}
            </div>
          </div>
        </section>

        <section className="section booking" id="booking">
          <div className="card booking-panel">
            <span className="eyebrow">BOOKING</span>
            <h2>预约到店</h2>
            <ul className="info-list">
              <li><strong>地址</strong><span>上海市浦东新区锦安东路64号</span></li>
              <li><strong>时间</strong><span>周二至周日 10:00 - 20:00</span></li>
              <li><strong>电话</strong><span>138-0000-0000</span></li>
            </ul>
            <div className="pet-map" aria-label="毛茸茸宠物洗护店地图标记">
              <div className="store-map" ref={mapRef} />
            </div>
          </div>
          <form className="card booking-panel form" onSubmit={handleSubmit}>
            <label>
              宠物名字
              <input name="petName" placeholder="例如：奶茶" required />
            </label>
            <label>
              服务项目
              <select name="service" required defaultValue="">
                <option value="">请选择</option>
                <option>基础洁净浴</option>
                <option>精修造型</option>
                <option>皮毛护理</option>
              </select>
            </label>
            <label>
              期望到店时间
              <input name="visitTime" type="datetime-local" required />
            </label>
            <label>
              联系方式
              <input name="phone" inputMode="tel" placeholder="手机号" required />
            </label>
            <label>
              备注
              <textarea name="note" placeholder="品种、体重、是否怕水或怕吹风" />
            </label>
            <button className="button" type="button" onClick={handleBookingClick}>提交预约</button>
            <div className="toast" role="status" aria-live="polite">{toast}</div>
          </form>
        </section>
      </main>

      <footer className="site-footer">
        © 2026 毛茸茸宠物洗护店 · 用耐心照顾每一次洗护
      </footer>
    </>
  );
}
