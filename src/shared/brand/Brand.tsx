import logo from "../../assets/kitunga_market.svg";
export function Brand() {
  return (
    <div className="brand">
      <span>
        <img src={logo} alt="" />
      </span>
      <div>
        KITUNGA MARKET<small>Panel d’administration</small>
      </div>
    </div>
  );
}
