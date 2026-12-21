import React, { useEffect, useMemo, useState } from "react";
import { Col, Container, Nav, Navbar, NavDropdown, Row, Tab, Tabs } from "react-bootstrap";
import { useDropzone } from "react-dropzone";
import * as XLSX from "xlsx";
import "./App.css";
import { columns, groupColumns } from "./AppColum";
import DataTable from "./DataTable";
import {
  applyMarketPrice,
  groupHoldings,
  HoldingRow,
  parseStockNo,
  rowsFromWorkbook,
  summarizeHoldings,
  TransactionRow,
} from "./portfolio";
import StockDetailModal from "./StockDetailModal";

export type { HoldingRow, TransactionRow };
/*
  {
    "id": 0,
    "成交": "2019-12-23T16:00:00.000Z",
    "股票": "[2882]國泰金",
    "交易": "整股",
    "買賣別": "買",
    "交易_1": "現股",
    "成交_1": 1000,
    "成交價": 46.7,
    "價金": 46700,
    "手續費": 39,
    "交易稅": 0,
    "應收": -46739,
    "融資金額": 0,
    "自備款": 0,
    "融資券": 0,
    "融券": 0,
    "標借費": 0,
    "利息": 0,
    "二代健保": 0,
    "損益": 0,
    "交割日": "2019-12-25T16:00:00.000Z",
    "幣別": "新台幣"
  },
*/
const App: React.FC = (props) => {
  const [files, setFiles] = useState<File[]>([]);
  const [modalShow, setModalShow] = useState(false);
  const [stockDetail, setStockDetail] = useState<TransactionRow[]>([]);
  const [data, setData] = useState<object[]>(
    localStorage.getItem("stock") ? JSON.parse(localStorage.getItem("stock") as string) : [],
  );
  const [groupData, setGroupData] = useState<{ [key: string]: any }>(
    localStorage.getItem("stock") ? JSON.parse(localStorage.getItem("group-stock") as string) : {},
  );
  const [key, setKey] = useState("stock");
  const { getRootProps, getInputProps } = useDropzone({
    disabled: false,
    onDrop: (acceptedFiles) => {
      setFiles(
        acceptedFiles.map((file) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file),
          }),
        ),
      );
      const fileReader = new FileReader();
      fileReader.onload = (event: ProgressEvent<FileReader>) => {
        try {
          const result = event.target!.result;
          const workbook = XLSX.read(new Uint8Array(result as ArrayBuffer), {
            type: "array",
            cellDates: true,
          });
          const newData = rowsFromWorkbook(workbook);
          const newGroupData = groupHoldings(newData);
          console.log(newGroupData);
          setData(newData);
          setGroupData(newGroupData);
          localStorage.setItem("stock", JSON.stringify(newData));
          localStorage.setItem("group-stock", JSON.stringify(newGroupData));
        } catch (e) {
          console.error(e);
          return;
        }
      };
      fileReader.readAsArrayBuffer(acceptedFiles[0]);
    },
  });

  useEffect(() => {
    console.log("useEffect");

    const allPromise = Object.keys(groupData).map((key) => {
      console.log(key);
      const stockNo = parseStockNo(key);
      const url = `/stock/api/getStockInfo.jsp?ex_ch=tse_${stockNo}.tw&json=1&delay=0&_=`;
      return fetch(url, {})
        .then((response) => response.json())
        .then((data) => {
          console.log(data.msgArray[0].z);
          return applyMarketPrice(groupData[key], parseFloat(data.msgArray[0].z));
        })
        .catch((e) => {
          console.error("error on" + key);
          return { ...groupData[key], 市值: 0, 未實現損益: 0, 目前損益: 0 };
        });
    });
    Promise.all(allPromise).then((datas) => {
      const newGroup = datas.reduce((obj, item) => {
        obj[item.股票] = item;
        return obj;
      }, {});
      console.log("update", newGroup);
      newGroup["總損益"] = summarizeHoldings(datas);
      setGroupData(newGroup);
    });
  }, []);

  const holdingRows = useMemo(() => Object.values(groupData) as HoldingRow[], [groupData]);
  const holdingColumns = useMemo(() => groupColumns(setModalShow, setStockDetail), []);

  return (
    <div className="App">
      <Container>
        <Navbar collapseOnSelect expand="lg" bg="dark" variant="dark">
          <Navbar.Brand href="#home">元大投資xlsx匯入</Navbar.Brand>
          <Navbar.Toggle aria-controls="responsive-navbar-nav" />
          <Navbar.Collapse id="responsive-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link href="#features">Features</Nav.Link>
              <Nav.Link href="#pricing">Pricing</Nav.Link>
              <NavDropdown title="Dropdown" id="collasible-nav-dropdown">
                <NavDropdown.Item href="#action/3.1">Action</NavDropdown.Item>
                <NavDropdown.Item href="#action/3.2">Another action</NavDropdown.Item>
                <NavDropdown.Item href="#action/3.3">Something</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item href="#action/3.4">Separated link</NavDropdown.Item>
              </NavDropdown>
            </Nav>
            <Nav>
              <Nav.Link href="#deets">More deets</Nav.Link>
              <Nav.Link eventKey={2} href="#memes">
                Dank memes
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Navbar>
        <Tabs id="controlled-tab-example" activeKey={key} onSelect={(k) => k && setKey(k)}>
          <Tab eventKey="stock" title="股票庫存">
            <DataTable
              className="scroll-table"
              wrapperClassName="wrapper"
              data={holdingRows}
              columns={holdingColumns}
            />
            <StockDetailModal
              show={modalShow}
              data={stockDetail}
              onHide={() => setModalShow(false)}
            ></StockDetailModal>
          </Tab>
          <Tab eventKey="transaction" title="交易明細">
            <DataTable className="table-sm" data={data as TransactionRow[]} columns={columns} />
          </Tab>
        </Tabs>

        <Row>
          <Col>
            <section className="container">
              <div {...getRootProps({ className: "dropzone disabled" })}>
                <input {...getInputProps()} />
                <p>拖拉Excel匯入資料</p>
              </div>
              {/* <aside>
                <h4>Files</h4>
                <ul>{fs}</ul>
              </aside> */}
            </section>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default App;
