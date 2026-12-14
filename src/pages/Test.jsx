import { CloudCog } from 'lucide-react'
import React, { useEffect, useState } from 'react'

function Test() {
  const [data, setData] = useState("")
  console.log(data)
  const handleSubmit = (e) => {
    e.preventDefault()

  }
  // useEffect(() => {
  //   const intervel = setInterval(() => {
  //     console.log("gaurav")
  //     setData((prev) => prev + "🥰")
  //   }, 1000)
  //   return () => clearInterval(intervel)
  // }, [])
  return (
    <div>
      <form onSubmit={handleSubmit}></form>
      <input type="text" value={data} onChange={(e) => setData(e.target.value)} className='border-2 border-black' />

    </div>

  )

}

export default Test





