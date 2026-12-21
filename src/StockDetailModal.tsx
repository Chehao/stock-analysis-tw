import { Modal } from "react-bootstrap";
import { TransactionRow } from "./portfolio";
import { detailColumns } from "./AppColum";
import DataTable from "./DataTable";

interface Props {
  data: TransactionRow[];
  show: boolean;
  onHide: () => void;
}

export default function StockDetailModal({ data, show, onHide }: Props) {
  const stockName = data.find((row) => row.股票 && row.股票 !== "總計")?.股票 || "股票明細";

  return (
    <Modal size="xl" show={show} onHide={onHide} dialogClassName="modal-90w">
      <Modal.Header closeButton>
        <Modal.Title>{stockName}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <DataTable data={data} columns={detailColumns} />
      </Modal.Body>
    </Modal>
  );
}
