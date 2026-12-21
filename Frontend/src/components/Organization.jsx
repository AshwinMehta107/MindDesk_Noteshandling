import { useContext } from "react";
import { Session } from "../session";

export default function Organization({ register }) {
  const { user } = useContext(Session);
  return <div className="form-group">
    <label htmlFor="folder">Folder</label>
    <select id="folder" {...register("folder")}>
      <option value="">No folder</option>
      {user.folders?.map(name => <option key={name}>{name}</option>)}
    </select>
    <label htmlFor="category">Category</label>
    <input id="category" placeholder="e.g. Study" maxLength={50} {...register("category")} />
  </div>;
}
