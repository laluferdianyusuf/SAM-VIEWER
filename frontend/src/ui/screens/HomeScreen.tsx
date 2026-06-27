import { useState } from "react";
import { OnlineTab } from "./Home/OnlineTab";
import { ManualInsert } from "./Home/ManualInsert";
import { SubTabs } from "../components/SubTabs";

export function HomeScreen() {
  const [activeTab, setActiveTab] = useState<"online" | "manual">("online");

  return (
    <div className="w-full max-w-6xl">
      <SubTabs
        tabs={[
          { id: "online", label: "Online Collect" },
          { id: "manual", label: "Manual Insert" },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />
      {activeTab === "online" ? <OnlineTab /> : <ManualInsert />}
    </div>
  );
}
