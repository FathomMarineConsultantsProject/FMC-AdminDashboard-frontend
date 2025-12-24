import React from 'react'
import AddShip from './AddShip';
interface head{
  name:string;
  imo:string;
  flag:string;
  class:string;
  owner:string;
  actions:string;
}
const ManageShips = () => {
  const rowHeader = [
    "Name",
    "IMO",
    "Flag",
    "Class",
    "Owner",
    "Actions",
  ]
const ships:ManageShips[]=[];

  return (
    <div>
      <button><AddShip/></button>
      <div>
        <table>
          <thead>
            <tr>
              {rowHeader.map((row,index)=>(
                <th key={index}>{row}</th>
              ))}
            </tr>
          </thead>

          {/**Table body Section */}
          <tbody>
            {ships.length > 0 ? (
              ships.map((ship,index)=>(
                <tr key={index}>
                  <td>{ship.name}</td>
                  <td>{ship.imo}</td>
                  <td>{ship.flag}</td>
                  <td>{ship.class}</td>
                  <td>{ship.owner}</td>
                  <td>
                    <button>Choose File</button>
                  </td>
                  <td>
                    <button>Upload Crew</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ManageShips