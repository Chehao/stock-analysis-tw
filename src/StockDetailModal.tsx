import { Modal } from "react-bootstrap";
import { TransactionRow } from "./App";
import { detailColumns } from "./AppColum";
import DataTable from "./DataTable";

interface Props {
  data: TransactionRow[];
  show: boolean;
  onHide: () => void;
}

export default function StockDetailModal({ data, show, onHide }: Props) {
  return (
    <Modal size="xl" show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>股票明細</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <DataTable data={data} columns={detailColumns} />
      </Modal.Body>
    </Modal>
  );
}
