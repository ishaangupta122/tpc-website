import { useState } from "react";
import { DataContext } from "../hooks/useResource";
import { createDataStore } from "../lib/dataStore";

const DataProvider = ({ children }) => {
  const [store] = useState(createDataStore);
  return <DataContext.Provider value={store}>{children}</DataContext.Provider>;
};

export default DataProvider;
