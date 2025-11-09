import React, { useState, useEffect } from 'react'
import { MdDelete } from "react-icons/md";
import { FaPlay, FaRegFileVideo, FaPhotoVideo } from "react-icons/fa";
import '@ant-design/v5-patch-for-react-19';
import { Button, Form, Input, message, Modal, Popconfirm, Select, Tooltip } from 'antd';
import { usePlaylist } from './zustand/usePlaylist';
import { ToastContainer, toast } from 'react-toastify';
import getYouTubeID from 'get-youtube-id';
import moment from 'moment';

const App = () => {
  const [openplaylist, setOpenplaylist] = useState(false)
  const [openVideo, setOpenVideo] = useState(false)
  const [activelist, setActivelist] = useState('Playlist')
  const [playlistForm] = Form.useForm()
  const [videoForm] = Form.useForm()
  const { playlist, setPlaylist, setvideo, video, removevideo } = usePlaylist()
  const [data, setData] = useState(video)

  // Sync data with selected playlist
  useEffect(() => {
    if (activelist === 'All') {
      setData(video)
    } else {
      const filtered = video.filter((item) => item.playlist === activelist)
      setData(filtered)
    }
  }, [activelist, video])

  const createPlay = (value) => {
    setPlaylist(value.playlist)
    toast.success("Playlist Added")
    modelclose()
  }

  const modelclose = () => {
    playlistForm.resetFields()
    setOpenplaylist(false)
  }

  const videoModelclose = () => {
    videoForm.resetFields()
    setOpenVideo(false)
  }

  const browserPlaylist = (playlist) => {
    setActivelist(playlist)
  }

  const addvideo = (value) => {
    const videoId = getYouTubeID(value.url)
    if (!videoId) {
      message.error('Invalid video URL')
      return
    }

    value.date = new Date()
    value.thumbnail = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
    value.id = videoId
    setvideo(value)
    videoModelclose()
  }

  const deletVideo = (id) => {
    removevideo(id)
    toast.error('Video deleted')
  }

  return (
    <>
      <div className='min-h-screen bg-gray-100 flex flex-col md:flex-row'>
        {/* Sidebar */}
        <aside className='w-full md:w-[300px] bg-[linear-gradient(27deg,_#a1c4fd,_#c5e9ff)] shadow-lg p-5 rounded-tr-3xl'>
          <div className='flex flex-col gap-2 mt-2'>
            <button
              onClick={() => browserPlaylist('All')}
              className={`p-3 rounded-lg active:scale-95 duration-300 capitalize ${activelist === 'All' ? 'bg-pink-500 text-white' : 'bg-white text-black'}`}
            >
              All Data
            </button>

            {playlist.map((item, index) => (
              <button
                onClick={() => browserPlaylist(item)}
                key={index}
                className={`p-3 rounded-lg active:scale-95 duration-300 capitalize ${activelist === item ? 'bg-pink-500 text-white' : 'bg-white text-black'}`}
              >
                {item}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <section className='flex-1 px-3 py-3'>
          <nav className='bg-[linear-gradient(273deg,_#667eea,_#764ba2)] p-6 rounded-lg text-white flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-10'>
            <h1 className='text-xl font-bold capitalize'>{activelist}</h1>
            <div className='flex items-center justify-center gap-3 flex-wrap'>
              <button onClick={() => setOpenVideo(true)} className='flex items-center text-black bg-white rounded-lg px-3 py-2 gap-2 active:scale-95 duration-200'>
                <FaRegFileVideo className='text-xl' />
                Add Video
              </button>
              <button onClick={() => setOpenplaylist(true)} className='flex items-center text-black bg-white rounded-lg px-3 py-2 gap-2 active:scale-95 duration-200'>
                <FaPhotoVideo className='text-xl' />
                New Playlist
              </button>
            </div>
          </nav>

          {/* Video Grid */}
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mt-10'>
            {data.map((item, index) => (
              <div key={index} className='border border-gray-400 rounded-lg shadow-lg hover:scale-105 duration-300 transition-transform cursor-pointer bg-white'>
                <img src={item.thumbnail} alt={item.title} className='rounded-t-lg w-full' />
                <div className='p-3 flex flex-col'>
                  <Tooltip title={item.title}>
                    <h2 className='font-medium'>{item.title.slice(0, 15)}...</h2>
                  </Tooltip>
                  <label className='text-sm'>{moment(item.date).format('DD MMM YYYY, hh:mm:ss')}</label>
                  <div className='mt-2 flex justify-between'>
                    <a href={item.url} target='_blank' rel="noopener noreferrer"
                      className='flex items-center gap-1 bg-green-500 text-white rounded-md py-1 px-2 active:scale-95 duration-300'>
                      <FaPlay />
                      Play
                    </a>

                    <Popconfirm title='Do you want to delete this video?' onConfirm={() => deletVideo(item.id)}>
                      <button className='flex items-center bg-red-500 text-white rounded-md py-1 px-2 active:scale-95 duration-300'>
                        <MdDelete />
                        Delete
                      </button>
                    </Popconfirm>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Playlist Modal */}
        <Modal open={openplaylist} footer={null} onCancel={modelclose} title='New Playlist'>
          <Form onFinish={createPlay} form={playlistForm}>
            <Form.Item name='playlist' rules={[{ required: true }]}>
              <Input placeholder='Enter Playlist Name' size='large' />
            </Form.Item>
            <Form.Item>
              <Button size='large' type='primary' htmlType='submit'>Create</Button>
            </Form.Item>
          </Form>
        </Modal>

        {/* Add Video Modal */}
        <Modal open={openVideo} footer={null} title='Add New Video' onCancel={videoModelclose}>
          <Form onFinish={addvideo} form={videoForm}>
            <Form.Item name='title' rules={[{ required: true }]}>
              <Input placeholder='Enter Video Title' size='large' />
            </Form.Item>
            <Form.Item name='url' rules={[{ required: true, type: 'url' }]}>
              <Input placeholder='Enter YouTube Video URL' size='large' />
            </Form.Item>
            <Form.Item name='playlist' rules={[{ required: true }]}>
              <Select size='large' placeholder='Choose Playlist'>
                {playlist.map((item, index) => (
                  <Select.Option key={index} value={item}>{item}</Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item>
              <Button htmlType='submit' size='large' danger type='primary'>Add</Button>
            </Form.Item>
          </Form>
        </Modal>

        <ToastContainer />
      </div>
    </>
  )
}

export default App
