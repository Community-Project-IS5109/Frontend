import React, { useState } from "react";

const CommunityAndEnvironment = () => {
  const [selectedFarmerId, setSelectedFarmerId] = useState("F014");

  const farmers = [
    {
      id: "F014",
      name: "Nimal Perera",
      locality: "Hatton",
      contact: "nimal@farm.example",
      contribution: "1,200 kg",
      paymentInfo:
        "F014 payment · September 2026 · LKR 720,000 · Paid on 30 Sep 2026 · Reference PAY-014",
    },
    {
      id: "F027",
      name: "Saman Silva",
      locality: "Dickoya",
      contact: "saman@farm.example",
      contribution: "950 kg",
      paymentInfo:
        "F027 payment · September 2026 · LKR 570,000 · Paid on 30 Sep 2026 · Reference PAY-027",
    },
    {
      id: "F039",
      name: "Mala Kumari",
      locality: "Talawakelle",
      contact: "mala@farm.example",
      contribution: "700 kg",
      paymentInfo:
        "F039 payment · September 2026 · LKR 420,000 · Paid on 30 Sep 2026 · Reference PAY-039",
    },
  ];

  const activities = [
    {
      date: "22 Sep 2026",
      activity: "Tree planting · Replanted the stream boundary",
      impact: "120 trees planted",
      employees: 18,
    },
    {
      date: "15 Sep 2026",
      activity: "Water care · Repaired wash-water leaks",
      impact: "8,000 litres saved / month",
      employees: 6,
    },
  ];

  const activePayment = farmers.find((f) => f.id === selectedFarmerId)?.paymentInfo;

  return (
    <div className="min-h-screen flex bg-[#f4f7f5] text-[#1c2b24] font-sans">
      <aside className="w-[235px] shrink-0 bg-[#12392b] text-[#e6efe9] flex flex-col py-6 px-4 select-none">
        <div className="px-2 mb-6">
          <h1 className="text-[21px] font-serif font-semibold text-white leading-tight tracking-tight">
            Forest Hill Tea
          </h1>
          <p className="text-[10.5px] tracking-[0.12em] text-[#8eb3a2] uppercase mt-1.5">
            OPERATIONS DASHBOARD
          </p>
        </div>

        <div className="px-2 mb-7 space-y-3">
          <p className="text-[11px] tracking-[0.08em] text-[#98b8a8] uppercase">
            BUDDHIKA DISSANAYAKE
          </p>
          <p className="text-[10.5px] tracking-[0.1em] text-[#7ea392] uppercase">
            ADMIN
          </p>
        </div>

        <nav className="flex-1 space-y-6">
          <div>
            <p className="px-2 mb-2 text-[10px] font-semibold tracking-[0.12em] text-[#7ea392] uppercase">
              OVERVIEW
            </p>
            <div className="space-y-1 text-[13.5px]">
              <a
                href="/dashboard"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Executive dashboard
              </a>
            </div>
          </div>

          <div>
            <p className="px-2 mb-2 text-[10px] font-semibold tracking-[0.12em] text-[#7ea392] uppercase">
              ANALYTICS
            </p>
            <div className="space-y-1 text-[13.5px]">
              <a
                href="/dashboard/production"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Tea production
              </a>
              <a
                href="/dashboard/estimates"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Future estimates
              </a>
              <a
                href="/dashboard/sales"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Sales and markets
              </a>
              <a
                href="/dashboard/community"
                className="block px-3 py-2.5 rounded-lg bg-[#255945] text-white font-medium leading-snug"
              >
                Community and
                <br />
                environment
              </a>
              <a
                href="/dashboard/employment"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Employment
              </a>
              <a
                href="/dashboard/reports"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Reports
              </a>
            </div>
          </div>

          <div>
            <p className="px-2 mb-2 text-[10px] font-semibold tracking-[0.12em] text-[#7ea392] uppercase">
              DATA ENTRY
            </p>
            <div className="space-y-1 text-[13.5px]">
              <a
                href="/data-entry/production"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Production
              </a>
              <a
                href="/data-entry/farmer"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Farmers
              </a>
              <a
                href="/data-entry/employee"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Employees
              </a>
              <a
                href="/data-entry/sales"
                className="block px-3 py-2.5 rounded-lg text-[#e3ede7] hover:bg-[#1b4a39] transition"
              >
                Sales
              </a>
            </div>
          </div>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[58px] bg-white border-b border-[#e5ebe7] flex items-center justify-end px-8">
          <button className="text-[13px] font-semibold text-[#1a4331] underline underline-offset-2 hover:text-[#123023]">
            Log out
          </button>
        </header>

        <main className="flex-1 p-7 md:p-8 max-w-[1160px] w-full">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-[28px] font-bold text-[#1a4331] leading-tight tracking-tight">
                Community &amp; environment
              </h2>
              <p className="text-[13px] text-[#6b7c73] mt-1">
                Farmer contributions, local support and environmental activities · September 2026
              </p>
            </div>
            <button className="bg-[#1f513b] hover:bg-[#173e2d] text-white text-[13px] font-medium px-4 py-2.5 rounded-md transition">
              + Add farmer
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white border border-[#e2e8e4] rounded-xl p-5">
              <p className="text-[12px] text-[#6b7c73]">Contributing farmers</p>
              <p className="text-[26px] font-bold text-[#1a4331] mt-1.5 leading-none">
                86
              </p>
            </div>

            <div className="bg-white border border-[#e2e8e4] rounded-xl p-5">
              <p className="text-[12px] text-[#6b7c73]">Farmer tea contribution</p>
              <p className="text-[26px] font-bold text-[#1a4331] mt-1.5 leading-none">
                12,400 kg
              </p>
              <p className="text-[11.5px] text-[#6b7c73] mt-2">
                Recorded finished-tea equivalent
              </p>
            </div>

            <div className="bg-white border border-[#e2e8e4] rounded-xl p-5">
              <p className="text-[12px] text-[#6b7c73]">Local jobs supported</p>
              <p className="text-[26px] font-bold text-[#1a4331] mt-1.5 leading-none">
                112
              </p>
              <p className="text-[11.5px] text-[#6b7c73] mt-2">Of 124 employees</p>
            </div>
          </div>

          <section className="bg-white border border-[#e2e8e4] rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-semibold text-[#1c2b24]">
                Farmer directory &amp; contributions
              </h3>
              <button className="text-[13px] font-semibold text-[#1a4331] underline underline-offset-2">
                Showing 3 of 86 farmers
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f1f3f1] text-[#5c6b63] text-[12px]">
                    <th className="py-2.5 px-3 font-medium">Farmer</th>
                    <th className="py-2.5 px-3 font-medium">Locality / contact</th>
                    <th className="py-2.5 px-3 font-medium">September contribution</th>
                    <th className="py-2.5 px-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e8edea] text-[13px] text-[#22302a]">
                  {farmers.map((farmer) => {
                    const isSelected = selectedFarmerId === farmer.id;
                    return (
                      <tr key={farmer.id} className="hover:bg-[#fafcfb]">
                        <td className="py-3.5 px-3 font-medium">
                          {farmer.id} · {farmer.name}
                        </td>
                        <td className="py-3.5 px-3 text-[#2c3b34]">
                          {farmer.locality} · {farmer.contact}
                        </td>
                        <td className="py-3.5 px-3">{farmer.contribution}</td>
                        <td className="py-3.5 px-3 text-[#1f513b] font-medium">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedFarmerId(isSelected ? null : farmer.id)
                            }
                            className="hover:underline"
                          >
                            {isSelected ? "Hide" : "View"}
                          </button>
                          <span className="mx-1 text-[#1f513b]">/</span>
                          <button type="button" className="hover:underline">
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {activePayment && (
              <div className="mt-4 bg-[#f7f0df] border border-[#efe2c4] text-[#8a6523] text-[12.5px] px-4 py-3 rounded-lg">
                {activePayment}
              </div>
            )}

            <div className="mt-4">
              <button className="text-[13px] font-semibold text-[#1a4331] underline underline-offset-2">
                Show more farmers
              </button>
            </div>
          </section>

          <section className="bg-white border border-[#e2e8e4] rounded-xl p-6 mb-6">
            <h3 className="text-[16px] font-semibold text-[#1c2b24] mb-4">
              Environmental activity register
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f1f3f1] text-[#5c6b63] text-[12px]">
                    <th className="py-2.5 px-3 font-medium">Date</th>
                    <th className="py-2.5 px-3 font-medium">Activity &amp; description</th>
                    <th className="py-2.5 px-3 font-medium">Impact measure</th>
                    <th className="py-2.5 px-3 font-medium">Employees</th>
                    <th className="py-2.5 px-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e8edea] text-[13px] text-[#22302a]">
                  {activities.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#fafcfb]">
                      <td className="py-3.5 px-3 whitespace-nowrap">{item.date}</td>
                      <td className="py-3.5 px-3">{item.activity}</td>
                      <td className="py-3.5 px-3">{item.impact}</td>
                      <td className="py-3.5 px-3">{item.employees}</td>
                      <td className="py-3.5 px-3">
                        <button
                          type="button"
                          className="text-[#1f513b] font-medium hover:underline"
                        >
                          Edit below
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-[12px] text-[#6b7c73]">
              September community contribution: 18 employees joined the tree-planting activity.
            </p>
          </section>

          <section className="bg-white border border-[#e2e8e4] rounded-xl p-6">
            <h3 className="text-[16px] font-semibold text-[#1c2b24]">
              Record environmental activity
            </h3>
            <p className="text-[12px] text-[#6b7c73] mt-1 mb-5">
              Add a new activity or update a selected register entry.
            </p>

            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#22302a] mb-1.5">
                    Date
                  </label>
                  <input
                    type="text"
                    defaultValue="30 Sep 2026"
                    className="w-full border border-[#d8e0db] rounded-md px-3.5 py-2.5 text-[13.5px] text-[#1c2b24] focus:outline-none focus:border-[#1f513b]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#22302a] mb-1.5">
                    Activity
                  </label>
                  <input
                    type="text"
                    defaultValue="Waste sorting"
                    className="w-full border border-[#d8e0db] rounded-md px-3.5 py-2.5 text-[13.5px] text-[#1c2b24] focus:outline-none focus:border-[#1f513b]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#22302a] mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  defaultValue="Separate paper and packaging for collection at the factory."
                  className="w-full border border-[#d8e0db] rounded-md px-3.5 py-2.5 text-[13.5px] text-[#1c2b24] focus:outline-none focus:border-[#1f513b]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#22302a] mb-1.5">
                    Impact measure (include unit)
                  </label>
                  <input
                    type="text"
                    defaultValue="150 kg sent for recycling"
                    className="w-full border border-[#d8e0db] rounded-md px-3.5 py-2.5 text-[13.5px] text-[#1c2b24] focus:outline-none focus:border-[#1f513b]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#22302a] mb-1.5">
                    Participating employees
                  </label>
                  <input
                    type="text"
                    defaultValue="E001, E002 and 8 others"
                    className="w-full border border-[#d8e0db] rounded-md px-3.5 py-2.5 text-[13.5px] text-[#1c2b24] focus:outline-none focus:border-[#1f513b]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="bg-[#1f513b] hover:bg-[#173e2d] text-white text-[13px] font-medium px-4 py-2.5 rounded-md transition"
                >
                  Save activity
                </button>
                <button
                  type="button"
                  className="bg-white border border-[#d8e0db] hover:bg-[#f4f7f5] text-[#1c2b24] text-[13px] font-medium px-4 py-2.5 rounded-md transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </main>
      </div>
    </div>
  );
};

export default CommunityAndEnvironment;